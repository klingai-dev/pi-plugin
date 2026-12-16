# Account-scoped capability discovery

Read this before choosing a model for generation or a model recommendation. Status, credit, and library queries do not need model discovery.

## Discover candidates

1. Read the current connection's complete `tools/list`, following all pagination. Only discovered tools are candidates. A failed discovery is not an empty list and must not trigger a fallback to old capabilities.
2. If the live `who_am_i` schema declares `tools`, pass a nonempty set of relevant generation tools; otherwise read the full response. Do not invent model or field filters. For V4 discovery, include all discovered generation tools that support the requested output type and intent.
3. Treat `who_am_i.availableModels` and each tool's `models` as the authority for this account. Match requested canonical names or declared aliases within that set. A tool's existence, examples, membership tier, or `defaultModel` alone does not establish model access; the default must also belong to its model set.
4. If a requested model is missing from the filtered response, check the remaining discovered generation tools before concluding it was not returned. A model available only for another output type is not a candidate for this request. Explain that mismatch without claiming an account permission failure or changing the requested media type.
5. Fix one tool/model pair, then read [model parameters](model-parameters.md). Never move a model or its arguments to a different tool.

## Audio candidates and rollout gating

Check live `tools/list` and `who_am_i` **before** calling `text_to_audio`, `audio_edit`, `voice_*`, uploading local files for `voice_create`, or binding `VOICE_ID` in `omni_ref_video`. Describe the listed audio tool through Pi's `mcp({describe: "<listed tool>"})` proxy, then query `who_am_i` for compatible models on that tool and verify mode, count, prompt limits, and `allowedInputTypes` (`VOICE_ID`) for any requested voices. If the required tool is absent from `tools/list`, `who_am_i` returns no models for it, or the server returns a rollout, allowlist, or permission refusal, explain that the feature is rolling out gradually and is not yet enabled for this account, then stop — do not re-login, switch region or channel, retry, or call `feedback`. Prompt-only work and existing-work downloads do not need model discovery.

## Video candidates

For text-driven video, query `text_to_video`; for image-driven video or keyframes, query `image_to_video`; for upgrading a completed `480p` draft to `1080p` final, query `draft_to_final_video`; for video modification/editing or multimodal references, query `omni_ref_video`. When `omni_ref_video` exists, include it in the same capability query for text-driven and image-driven requests as well. For example, a pure-text request queries `["text_to_video", "omni_ref_video"]` when both exist and the filter is supported. Do not exclude omni reference because there are no attachments: the selected model's required inputs determine whether text-only generation is valid.

Model availability for `kling-video-v4_5_preview` is determined strictly by live `who_am_i.availableModels` (server authority). **Never** treat `query_membership_and_credits` showing a non-member as "account does NOT support `kling-video-v4_5_preview`", and never submit a model ID omitted from `who_am_i`. Whenever `kling-video-v4_5_preview` is returned in live `who_am_i`, both members and non-members can use it with the live `who_am_i` defaults and caps (members default to `1080p` + `30s`; non-members default to `480p` + `10s`). `draft_to_final_video` remains membership-gated by the server.

Host tool-name search must discover these candidates, not just the legacy entry point. Search results for `text_to_video` alone are not a complete tool inventory. Motion transfer must retain its subject-image and motion-source requirements. See [video model routing](../../kling-ai-generate-video/references/model-routing.md) before choosing a video model.

## Selection and visibility

Apply the live compatibility checks on every route. The model recommendations
and preferences here and in linked image/video routing guides apply only to the
local creative route selected by [workflow routing](workflow-routing.md). On a
remote or bypass route, validate that route's chosen model/settings without
replacing them with local preferences. If that route leaves the model open, use
a compatible live default or present compatible choices for review.

- A user-specified available model takes precedence if it satisfies all required live capabilities.
- When no remote `skill_catalog` workflow is active and the user leaves the video model unspecified:
  - **`kling-video-v4_5_preview` in live `who_am_i` (both members AND non-members):** default to **Kling 4.5 Preview (`kling-video-v4_5_preview`)** for pure `text_to_video` or single-first-frame / first-and-last-frame `image_to_video` (`first_image` required; tail-frame-only unsupported), preserving live `who_am_i` defaults for resolution and duration (members default to `1080p` + `30s`; non-members default to `480p` + `10s`). Do not force `1080p` or `30s` onto non-members whose live `who_am_i` defaults/caps are `480p` / `10s`, and do not override a member's `30s` default with the `5s`/`10s` heuristic. Multi-image, video reference, audio/voice reference (`VOICE_ID`), Elements, intermediate keyframes (`keyframe_*`), and video modification default to **Kling 4.0 (`kling-video-v4_0`)** on `omni_ref_video` (or keyframe `image_to_video`), or **Kling 4.0 Flash (`kling-video-v4_0_flash`)** when speed or credit savings are prioritized.
  - **`kling-video-v4_5_preview` absent from live `who_am_i`:** automatically fall back to a compatible model available in that account's live `who_am_i` (such as `kling-video-v4_0` or `kling-video-v4_0_flash`) and state the chosen model in the proposed settings.
- Only when a requested model or setting is gated by the server (e.g., `kling-video-v4_5_preview` is omitted from live `who_am_i`, or a non-member explicitly requests `1080p`, `30s`/`31–45s`, or `draft_to_final_video` and receives `"This feature is not available for the current account tier."` / `AUTH.MembershipNeed`): do not silently switch models and do not stop with a bare error and no alternative. Explain that the requested model or setting requires an active Kling membership and present two options: **Option 1** — upgrade / subscribe to Kling Membership on the official Kling website (prefer any dynamic official URL from MCP `tools/list` / `query_membership_and_credits`, or use the regional official URL: China `https://klingai.com/app/membership/membership-plan?r=26`, Global `https://kling.ai/app/membership/membership-plan?r=26`) and continue in this session after upgrading; **Option 2** — use the account's live-supported `kling-video-v4_5_preview` settings (such as `480p`/`10s`) or a compatible model in live `who_am_i` (such as `kling-video-v4_0` or `kling-video-v4_0_flash`, noting any duration cap or regenerating if `draft_to_final_video` was requested) and submit once the user confirms.
- If no compatible V4 model is returned and the user permits other models, choose a compatible live model, preferring the tool's available default. If the user requires V4 and declines alternatives, report the unmet requirement and stop. For images, follow the [image model selection rules](../../kling-ai-generate-image/SKILL.md#mode-rules).
- In user-facing recommendations, identify the selected model by its returned name. Do not describe it as "the latest model" or "最新模型", or recommend models absent from the current account response.
- Required references, duration, sound, speed, and budget take precedence over version preferences. Do not silently drop requirements, increase output count, or lower specifications to make a model fit.
- Reuse one successful discovery response during the same generation preparation. Refresh after reconnecting, switching account/endpoint, changed entitlements, a capability notification, or a rejected model/argument; query additional tools when the candidate set changes.
- A filtered response says nothing about unqueried tools. If full discovery still does not return a requested model, report only that the current connection did not return it. If the user says it is enabled, follow [capability troubleshooting](troubleshooting.md#model-capability-mismatch); do not guess a model identifier or probe access by generating.
- Model capability comes from `who_am_i`; request encoding comes from the tool's `inputSchema`. Tool examples cannot expand model capabilities. Refresh inconsistent or incomplete definitions; if no valid request satisfies both, stop before submission.
