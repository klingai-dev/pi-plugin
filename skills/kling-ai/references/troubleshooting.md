# Troubleshooting

## MCP tools are missing after installation

Run `/kling-region`, reload Pi with `/reload`, and confirm that exactly one
`kling-ai` server appears in `/mcp`. Then run `/mcp reconnect kling-ai`.
Do not ask for an API key as a workaround.

## Not authorized or not linked

Run `/kling-region` to verify the selected account region, then run
`/mcp-auth kling-ai` and complete the browser OAuth flow. Use
`/mcp logout kling-ai` before an intentional account or region switch. If OAuth
returns `invalid_target`, do not invent an `oauth_resource` override; report the
Pi diagnostic and verify the current Kling protected-resource metadata. On OAuth
missing-scope errors (`insufficient_scope`), guide the user to disconnect and
reconnect with full access, and do not call `feedback` (never frame `feedback`
as a support ticket to restore access).

## Region appears wrong

Treat `/kling-region` as the only source of truth. Membership and credit results,
account metadata, and the packaged template filenames do not establish which
endpoint is active. Never copy or symlink `mcp.global.json` or `mcp.china.json`
into host configuration.

## Upload or media reference fails

- Read the live `file_upload` schema and [asset workflow](asset-workflows.md).
- A ticket is only the first step. Complete the multipart upload with `ticket` and binary `file`, then use the confirmed media URL.
- Reuse the objective's `taskTraceId` where accepted. Never send local paths or expired signed URLs as remote media inputs.
- If upload is unavailable or fails, stop before dependent Element writes or generation. Do not silently switch to text-only generation or loop on upload requests.
- For invalid media or a signature error, verify the full URL from the successful upload response and the exact input slot. If the problem occurred before any generation call, fix the reference and complete the approved first submission.
- If the service says to retry with the same generation ID, query only a `generationId` confirmed for this submission. An upload ID, source work ID, or ID from another step cannot identify this task. If the submission did not yield a confirmed ID, report that creation and billing are unconfirmed, retain `taskTraceId`, and pause.
- When diagnosing a changed URL, compare the upload response, the reference provided to the model, the tool-call arguments, and the actual outbound MCP request where available. Record only redacted URL summaries and query parameter names, and identify any missing evidence. A resource error alone does not identify where the URL changed.

## Parameter or resolution rejected

- On `InvalidWhoAmITools`, check the `tools` parameter passed to `who_am_i`: pass `{}` when unsure of the filter scope, or a strict string array of exact tool names from `tools/list` (never comma-joined strings, `mcp__` prefixes, or deprecated names).
- Check the submitted top-level `model` for omission, null, empty, or whitespace-only values. Compare all `required: true` `arguments[]`, including `prompt` when required, and the exact required `inputs[]` slots against the selected model to avoid `InvalidParameter`. For example, `image_1` and `first_image` are separate slots; use `workRef` only for `draft_to_final_video` / `audio_edit` (`source_work`), never inside image or video input slots.
- For a resolution rejection, including on image-to-video Flash models, refresh `who_am_i` and compare the actual submitted value with the field, enum, and applicable conditions for the same account, connection, tool, and model. If the value matches and is still rejected, retain the trace ID and sanitized fields for the service maintainer. Ask the user to choose if their requested specification is unavailable.
- To locate a missing or changed field, compare the model's tool-call arguments with the client's outbound MCP arguments and the same turn's schema `required` list where available. Preserve the original prompt, mode, and reference roles. Correct the rejected field only and follow the core approval rule before any new submission.

## Model capability mismatch

If the user says a requested model is enabled but it is absent, follow [capability discovery](capability-discovery.md): finish all tool-list pages, include `omni_ref_video` for video when present, and query remaining generation entry points before concluding the model was not returned. Check the actual connection, endpoint, and MCP version, then refresh discovery. Another client's results or website membership do not replace this connection's account-scoped capabilities.

If the mismatch remains, report that the current connection did not return the requested model and the cause needs investigation. Do not label it an account-permission failure without evidence, change accounts/endpoints, probe guessed model names through generation, or silently fall back to an older model. Keep diagnostics sanitized; omit credentials, private account fields, and signed URLs.

## Gradual rollout or allowlist refusal (Audio 1.0 / Voice library)

Audio generation (`text_to_audio`), audio editing (`audio_edit`), voice library tools (`voice_*`), and `VOICE_ID` binding are rolling out gradually. Always check live `tools/list` and `who_am_i` before invoking them or uploading local files for `voice_create`. If the needed tool is absent from `tools/list`, `who_am_i` returns no models for it, or the server returns a rollout, allowlist, or permission refusal, explain that the feature is rolling out gradually and is not yet enabled for this account, then stop. Do not re-login, switch region or channel, retry, or call `feedback`.

## Membership-gated feature refusal (Kling 4.5 Preview / `draft_to_final_video`)

Model availability for `kling-video-v4_5_preview` is determined strictly by live `who_am_i.availableModels` (server authority): **never** treat `query_membership_and_credits` showing a non-member as "account does NOT support `kling-video-v4_5_preview`", and never submit a model ID omitted from `who_am_i`. Whenever `kling-video-v4_5_preview` is returned in live `who_am_i`, both members and non-members can use it with the live `who_am_i` defaults and caps (members default to `1080p` + `30s`; non-members default to `480p` + `10s`). Member-only settings (such as `1080p`, `30s`/`31–45s`, `imageCount > 1`, or `draft_to_final_video`) may be rejected by the server before billing with `"This feature is not available for the current account tier."` or `AUTH.MembershipNeed`.

- Check live `who_am_i` before selecting a default video model: if `kling-video-v4_5_preview` is absent from `who_am_i` and the user left the model unspecified, automatically fall back to a compatible model available in that account's live `who_am_i` (such as `kling-video-v4_0` or `kling-video-v4_0_flash`) and state the chosen model in the proposed settings.
- Only when a requested model or setting is gated by the server (e.g., `kling-video-v4_5_preview` is omitted from `who_am_i`, or a non-member explicitly requests `1080p`, `30s`/`31–45s`, or `draft_to_final_video` and receives `"This feature is not available for the current account tier."` / `AUTH.MembershipNeed`): do not silently switch models, do not stop with a bare error and no alternative, and do not re-login, switch region, retry, or call `feedback`. Explain that the requested model or setting requires an active Kling membership and present **two clear options** for the user to choose:
  1. **Option 1 — Upgrade / subscribe to Kling Membership:** review plans and upgrade on the official Kling website (prefer any dynamic official URL returned by MCP `tools/list` / `query_membership_and_credits`, or visit the regional official membership plan page matched to the connected account region: China `https://klingai.com/app/membership/membership-plan?r=26`, Global `https://kling.ai/app/membership/membership-plan?r=26`), then continue in this session after upgrading;
  2. **Option 2 — Use live-supported settings or a compatible live model:** use the account's live-supported `kling-video-v4_5_preview` settings (such as `480p` / `10s`) or switch to a compatible model available in live `who_am_i` (such as **Kling 4.0 `kling-video-v4_0`** or **Kling 4.0 Flash `kling-video-v4_0_flash`** — noting any duration cap or regenerating if `draft_to_final_video` was requested), and submit once the user confirms.
- For `480p` drafts (`sampleInfo.isSample=true`), inspect `sampleInfo.isExpired` and `canUpscaleFinal` in `query_tasks` before calling `draft_to_final_video`. An expired draft cannot be upgraded. To modify a `480p` draft in `omni_ref_video` (`shortEdgePx >= 700` and `3–30s` required), upgrade it to `1080p` via `draft_to_final_video` first (only `1080p` videos `<= 30s` can be modified; `> 30s` videos cannot be modified).

## Element or motion cannot be used

- Resolve ambiguous names before selecting an ID. Use `element_get` to inspect the resource type and access before reuse or updates.
- Use Elements only with live models declaring both the resource type and binding argument, including conditional caps. Preserve required image inputs and use the model's prompt and structured bindings; entry point names alone do not establish support.
- Keep the existing cover and unmodified secondary images when updating an image Element. Do not change its resource type or delete-and-recreate without explicit authorization.
- Motion control requires a subject image and exactly one source: `motionId` or a video input. A library preview URL is not a motion ID. Validate source duration and model arguments; do not invent a `duration` parameter.
- An empty motion library is a valid result. The current tool surface has no motion create, update, or delete operation.

## Task is still running or the result App does not render

Follow [generation and results](../SKILL.md#generation-and-results) for App refresh and headless queries. If the user says a video or image did not appear, query the known task once. If refresh fails, report the task number and its last confirmed state.

Preserve the tool result and follow the [generation and results rules](../SKILL.md#generation-and-results) for the text fallback, usable result links, and completion status. Keep the same task number when the App fails to render.

## Submission fails or times out

Do not retry generation automatically. If a `generationId` is known, query it once. If no task number is known and the service did not confirm whether it created a task or charged credits, report the unknown state and keep the trace ID for troubleshooting. The current MCP cannot find a task by `taskTraceId`. Any new attempt needs fresh explicit authorization.

For a provider failure, return the sanitized message and preserve task IDs. Treat a generic “service temporarily unavailable” message as a service error even if its outer code is `InvalidParameter`. Use parameter troubleshooting when the response identifies a field.

## Insufficient credits, queue full, or rate limited

- For insufficient credits, use the current balance from `query_membership_and_credits` and the service response. Monthly plan credits do not establish the balance. Follow [resuming a paused generation](tool-workflows.md#resuming-a-paused-generation) and report the actual submission state. If no generation was submitted in this chat while `query_membership_and_credits` balance changes, clarify that this chat initiated no charge and credits are shared in real time across the Kling AI app and web.
- For a full generation queue (`TASK.MembershipQueueLimit`), keep multi-shot or batch video tasks serial or concurrency `<= 2`, immediately stop submitting further tasks, and wait for running `generationId`s to reach a terminal state before continuing (never spam retries). Retain the request settings and known task number, and report whether the request was rejected, queued, or remains unconfirmed based on the service response. Follow the same resume workflow if the user asks to continue.
- When no auto-refreshing widget handles polling, keep image/audio `query_tasks` intervals `>= 5–8s` and video `query_tasks` first check and every interval `>= 15s`. If a status query is rate limited (`RateLimitExceeded` / 429), wait `>= 20s` before re-checking; on repeated rate-limiting, stop querying this turn and report the last confirmed state and task number.

## Result link expired

Query the original `generationId` for current outputs immediately before reuse. Do not treat signed URLs as permanent asset identifiers or log them. If the task cannot be queried in the current region, explain the limitation rather than creating a replacement task.
