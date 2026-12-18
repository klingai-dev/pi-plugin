# Kling MCP input and output contract

This reference records only stable tool-level constraints. Always take models, defaults, enums, required fields, item limits, and media inputs from the current `tools/list` and `who_am_i` response.

## Tool groups

- Discovery and account: `who_am_i`, `query_membership_and_credits`, `logout`
- Generation and status: `text_to_image`, `image_to_image`, `text_to_video`, `image_to_video`, `draft_to_final_video`, `omni_ref_video`, `motion_control`, `text_to_audio`, `audio_edit`, `query_tasks`
- Media and reuse: `file_upload`, `voice_list`, `voice_create`, `voice_update`, `voice_delete`, `motion_library_list`, `element_create`, `element_list`, `element_get`, `element_update`, `element_delete`
- Creative workflow discovery, only when present on this connection: `skill_catalog`. Follow [workflow routing](workflow-routing.md) and its live schema; this read-only catalog does not establish model access or authorize generation.

Call only tools that exist in the current tool list.

## Generation request

- Generation tools normally use `model`, `arguments[]`, `inputs[]`, `rationale`, and `taskTraceId` (plus top-level `workflowSource` when declared by the live tool `inputSchema`, such as when following a `skill_catalog` workflow); the live tool `inputSchema` defines the actual outer request and encoding. Live `who_am_i` (`description`, `inputs[].description`, `arguments[]`) declarations for model capabilities, input combinations, native audio behavior, and remote workflow pointers override static summaries or examples. Omit unused inputs when allowed, but never omit required media.
- Always pass the exact canonical model ID returned by `who_am_i` for the selected tool in the top-level `model` field, even when an older schema omits it from `required`. Reject a missing, null, empty, or whitespace-only value before submission. Putting the model name in the prompt does not set the field.
- Each `arguments[]` item is `{name, value}`. Pass each declared parameter at most once and include all required parameters. Pass `value` as a string when required, including for numbers, booleans, and serialized arrays. Include an effective `prompt` when required, using an empty string only when the selected mode explicitly allows it and it matches the request (such as `image_to_video` on `kling-video-v4_5_preview` with `first_image`). For `draft_to_final_video`, pass `model: "kling-video-v4_5_preview"` and `arguments: [{"name": "source_work", "value": "<latest workRef>"}]`, omitting `prompt` and `inputs` (restored server-side). Check resolution against the selected model's exact field, enum, and conditions.
- URL inputs use `{name, inputType, url}`. A model-declared `VOICE_ID` slot takes `{name, inputType: "VOICE_ID", voiceId}`. Fill the selected model's exact required slots, such as `image_1` or `first_image` when declared. On `kling-video-v4_5_preview` `image_to_video`, `first_image` is always required (`first_image` alone or `first_image` + `tail_image`; tail-frame-only without `first_image` is invalid). For video modification via `omni_ref_video` (`kling-video-v4_0`), there is no separate `video_edit` tool: bind `works[].url` (never `workRef`) to `video_1` with `inputType: "URL"`, satisfying `shortEdgePx >= 700` and 3–30s duration. Use the live tool schema's exact `inputType` literal, including uppercase `URL` when declared, and the complete [media URL](asset-workflows.md#local-media-uploads).
- `rationale` explains the user's objective and parameter choices. It does not replace the generation prompt.
- `taskTraceId` is a UUIDv7. Reuse it for one objective and create a fresh value for an unrelated objective. It is a trace identifier, with no idempotency guarantee.

Follow [capability discovery](capability-discovery.md) before submission and reuse its successful response for the same preparation unless invalidated. Model capabilities come from `who_am_i`, while request structure comes from the tool `inputSchema`; general descriptions do not expand model capabilities. Refresh inconsistent definitions and stop if no valid request satisfies both. Apply the selected model's [parameter and combination constraints](model-parameters.md).

## Stable gates

- Element support is model-specific, not determined by an entry point's name. Do not pass an Element or prompt binding unless the selected model explicitly declares the binding argument and support for that resource type.
- Call `element_get` before using an Element. Check `elementSupport`, required media, individual and combined caps, and reference-video conditions for the selected model, including omni reference.
- `motion_control` requires a subject image. Follow the tool description when choosing exactly one motion source: a library `motionId` or a source video.
- When a model requires media from `file_upload`, do not pass a local path or arbitrary external URL directly.
- Model availability for `kling-video-v4_5_preview` is determined strictly by live `who_am_i.availableModels` (server authority): never pre-block non-members locally based on `query_membership_and_credits`, and never submit a model ID omitted from live `who_am_i`. Preserve live `who_am_i` defaults (`1080p` + `30s` for members; `480p` + `10s` for non-members). Member-only settings (such as `1080p`, `30s`/`31–45s`, `imageCount > 1`, or `draft_to_final_video`) are server-gated (returning `"This feature is not available for the current account tier."` / `AUTH.MembershipNeed`). `draft_to_final_video` also requires a completed, non-expired `480p` draft with `canUpscaleFinal=true`.
- Never pass an undeclared argument, input name, or enum value.

## Elements

- An image Element uses a cover and the provider-allowed number of secondary images. Do not combine it with a video resource.
- A video Element uses a video resource and may include voice only when the tool allows it. Do not combine it with cover or secondary images.
- Use only tags declared by the tool description.
- Call `element_get` before `element_update`, then update the complete object so omitted fields are not cleared accidentally.
- Obtain explicit user confirmation before deletion or a delete-and-recreate workflow.

## Known outputs

- Audio results include full-mix preview URLs, `durationMs`, `canEdit`, `workRef`, and `audioDownload`. For downloads use the [audio workflow](../../kling-ai-generate-audio/references/audio-prompting-and-modes.md#on-demand-downloads-and-concurrency-rule).
- Generation submission: `generationId`, `status`, and possibly `creditsConsumed` and `message`.
- `query_tasks`: `generationId`, `status`, `createTime`, `finishTime`, and `works[]`; work items may contain `status`, `contentType`, `url`, `urlWithoutWatermark`, `coverUrl`, `coverUrlWithoutWatermark`, `workRef`, `canEdit`, `canUpscaleFinal`, and `sampleInfo` (`isSample`, `ttlDays`, `expireTime`, `isExpired`, `expireTip` on `480p` drafts). Treat status case-insensitively and determine terminal state from the live response. When delivering a `480p` draft in text fallback (without a mounted MCP App), surface `sampleInfo.expireTip` (or `ttlDays` / `expireTime`) and `canUpscaleFinal`.
- First `file_upload` step: `ticket`, `uploadUrl`, and `expireAt`; then send multipart `ticket` and file bytes to `uploadUrl` and read the uploaded URL from that response.
- `query_membership_and_credits`: `userId`, `membershipType`, and `availableRemainCredits`.
- `motion_library_list`: `motions[{id,name,motionUrl,coverUrl,duration,hasAudio}]`, with `duration` in milliseconds.
- `element_list`: `elements[{id,name}]`.
- `element_get`: `id`, `name`, `description`, `resource`, and `tags`.
- `motion_control`: the normal generation submission result, followed by `query_tasks`.
- `element_create`: the tool description guarantees an Element `id`.

`element_update`, `element_delete`, and `logout` currently have no dependable public full `outputSchema`. Read and preserve their actual responses; do not claim undeclared fields. Machine-verifiable coverage of every successful output requires server-side `outputSchema` definitions or redacted success fixtures.
