# Global MCP current model parameter snapshot

Audit date: 2026-08-19 (with 2026-12-14 Kling 4.5 Preview, `draft_to_final_video`, and V4 omni-reference addendum). Source: live `who_am_i.availableModels` from `https://kling.ai/mcp/plugin`.

This is a complete verification snapshot, not a permanent source of truth. Call `who_am_i` again before submission and use current values when models, defaults, allowed values, required fields, or inputs change. Every `arguments[].value` is sent as a string, including booleans and JSON arrays.

## Complete input-name index

- Multi-image references: `image_1`, `image_2`, `image_3`, `image_4`, `image_5`, `image_6`, `image_7`, `image_8`, `image_9`, `image_10`.
- First and last frames: `first_image`, `tail_image`.
- Version 2.1 references: `subject_image_0`, `subject_image_1`, `subject_image_2`, `subject_image_3`, `scene_image`, `style_image`.
- Motion control: `image`, `video`.

Pass a name only when it is declared in the current inputs array for the target model.

## `text_to_image`

- `gemini-3.1-flash-image`: required `prompt`; `img_resolution=2k` (`0.5k/1k/2k/4k`); `aspect_ratio=16:9` (`1:1/1:4/1:8/2:3/3:2/3:4/4:1/4:3/4:5/5:4/8:1/9:16/16:9/21:9`); `imageCount=1` (`1–9`); no inputs.
- `gpt-image-2`: required `prompt`; `img_resolution=2k` (`1k/2k/4k`); `quality=medium` (`low/medium/high`); `aspect_ratio=1:1` (`1:1/2:3/3:2/3:4/4:3/4:5/5:4/9:16/16:9/21:9`); `imageCount=1` (`1–9`); no inputs.
- `gemini-3-pro-image`: required `prompt` and `img_resolution` (`1k/2k/4k`); `aspect_ratio=1:1` (`1:1/2:3/3:2/3:4/4:3/4:5/5:4/9:16/16:9/21:9`); `image_count=1` (`1–9`); no inputs.
- `kling-image-v3_0_omni`: required `prompt`; `img_resolution=4k` (`1k/2k/4k`); `aspect_ratio=3:4` (`auto/9:16/2:3/3:4/1:1/4:3/3:2/16:9/21:9`); `imageCount=1` (`1–9`); `elements` max 10; no inputs.
- `kling-image-o1`: required `prompt`; `img_resolution=2k` (`1k/2k`); `aspect_ratio=3:4` (`9:16/2:3/3:4/1:1/4:3/3:2/16:9/21:9`); `imageCount=1` (`1–9`); `elements` max 10; no inputs.
- `kling-image-v3_0`: required `prompt`; `img_resolution=2k` (`1k/2k`); ratio values as O1; `imageCount=1` (`1–9`); `elements` max 10; no inputs.
- `kling-image-v2_1`: required `prompt`; `img_resolution=2k` (`1k/2k`); ratio values as O1; `imageCount=1` (`1–9`); no inputs.

The tool-level description forbids Elements for `text_to_image`. Never pass `elements` or `<<<id>>>`, even when `who_am_i` lists that argument.

## `image_to_image`

- `gemini-3.1-flash-image`: required `prompt`; `img_resolution=2k` (`0.5k/1k/2k/4k`); optional `aspect_ratio` (`1:1/1:4/1:8/2:3/3:2/3:4/4:1/4:3/4:5/5:4/8:1/9:16/16:9/21:9`); `imageCount=1` (`1–9`); required `image_1`, optional `image_2` through `image_10`.
- `gpt-image2`: required `prompt`; `img_resolution=2k` (`1k/2k/4k`); `quality=medium` (`low/medium/high`); `aspect_ratio=1:1`; `imageCount=1` (`1–9`); required `image_1`, optional `image_2` through `image_10`.
- `gemini-3-pro-image`: required `prompt` and `img_resolution` (`1k/2k/4k`); `aspect_ratio=16:9`; `image_count=1` (`1–9`); required `image_1`, optional `image_2`.
- `kling-image-v3_0_omni`: required `prompt`; `img_resolution=4k` (`1k/2k/4k`); `aspect_ratio=3:4` including `auto`; `imageCount=1` (`-1` or `1–9`); `story_mode=false`; `elements` max 10; required `image_1`, optional `image_2` through `image_10`.
- `kling-image-o1`: required `prompt`; `img_resolution=2k` (`1k/2k`); ratio includes `auto`; `imageCount=1` (`1–9`); `elements` max 10; required `image_1`, optional `image_2` through `image_10`.
- `kling-image-v3_0`: required `prompt`; `img_resolution=1k` (`1k/2k`); ratio includes `auto`; `imageCount=1` (`1–9`); `elements` max 10; required `image_1`, optional `image_2` through `image_10`.
- `kling-image-v2_1`: optional `prompt`; `aspect_ratio=1:1` (`9:16/2:3/3:4/1:1/4:3/3:2/16:9/21:9`); `imageCount=1` (`1–9`); optional `subject_image_0` through `subject_image_3`, `scene_image`, and `style_image`.

For `kling-image-v2_1`, each `subject_image_N` description requires a same-URL `raw_subject_image_N`, and subject/scene/style must total at least two distinct references. The current inputs array omits raw fields; do not guess a submission until the schema conflict is fixed.

## December 2026 addendum: Kling 4.5 Preview, `draft_to_final_video`, and Kling 4.0 Omni

- **Account-tier visibility & availability (`kling-video-v4_5_preview` & `draft_to_final_video`):** visibility and availability are strictly governed by live `who_am_i` (and `tools/list`) plus account membership (`query_membership_and_credits`). For some accounts `kling-video-v4_5_preview` or `draft_to_final_video` **may not appear in `who_am_i` at all (invisible)**, while for other non-member accounts it **may appear in `who_am_i` (visible) yet require an active Kling membership** (non-member calls are rejected before billing with `"This feature is not available for the current account tier."` / `AUTH.MembershipNeed`). Never assume `kling-video-v4_5_preview` is present without checking live `who_am_i`, never submit a model ID omitted from `who_am_i`, and always verify active membership via `query_membership_and_credits` before selecting or submitting 4.5 Preview or `draft_to_final_video`.
- **`text_to_video` — `kling-video-v4_5_preview`:** required `prompt` (`maxPromptTokens=16000`); `duration=30` for active members (`3–45`, 1s steps; fallback `10` if profile cannot be resolved); `resolution=1080p` for active members (`1080p/480p`; fallback `480p` if profile cannot be resolved); `aspect_ratio=auto` (`auto/21:9/16:9/4:3/1:1/3:4/9:16`); `imageCount=1` (`1–4`; `> 1` requires VIP); no inputs, no Elements.
- **`image_to_video` — `kling-video-v4_5_preview`:** `prompt` up to `maxPromptTokens=16000` (explicit empty string `""` allowed with `first_image`); `duration=30` for active members (`3–45`, 1s steps; fallback `10` if profile cannot be resolved); `resolution=1080p` for active members (`1080p/480p`; fallback `480p` if profile cannot be resolved); `aspect_ratio=auto` (`auto/21:9/16:9/4:3/1:1/3:4/9:16`); `imageCount=1` (`1–4`; `> 1` requires VIP); **required `first_image`**, optional `tail_image` (**tail-frame-only `tail_image` without `first_image` is NOT supported**; no intermediate `keyframe_*`, no reference audio/video, no Elements).
- **`draft_to_final_video` — `kling-video-v4_5_preview`:** required `source_work` (`<latest workRef>` from a completed, non-expired `480p` draft with `canUpscaleFinal=true` in `query_tasks`); omit `prompt` and `inputs` (restored server-side); active membership required. `query_tasks` returns `sampleInfo` (`isSample`, `ttlDays`, `expireTime`, `isExpired`, `expireTip`), `canUpscaleFinal`, and `workRef` on `480p` drafts.
- **`omni_ref_video` — `kling-video-v4_0` & `kling-video-v4_0_flash`:** multimodal reference generation (multiple images, reference video, reference audio / `VOICE_ID` on 4.0, Elements) and **video modification/editing** (there is no `video_edit` tool; pass `works[].url`, never `workRef`, in `video_1` with `inputType: "URL"` on `kling-video-v4_0`). Video inputs require `shortEdgePx >= 700` and `3–30s` duration (`480p` drafts must be upgraded to `1080p` via `draft_to_final_video` first; `1080p` videos `<= 30s` can be modified; `1080p` videos `> 30s` cannot be modified).

## `text_to_video` (August 2026 baseline)

- `kling-video-v2_6`: required `prompt`; `duration=5` (`5/10`); `aspect_ratio=16:9` (`16:9/9:16/1:1`); `imageCount=1` (`1–4`); `resolution=1080p` (`720p/1080p`); `enable_audio=true`; no inputs.
- `kling-video-o1`: required `prompt`; `duration=5` (`5/10`); `aspect_ratio=16:9`; `resolution=1080p`; `imageCount=1` (`1–4`); `elements` max 7; no inputs.
- `kling-video-v3_0_omni`: required `prompt`; `duration=5` (`3–15`); `aspect_ratio=16:9`; `resolution=4k` (`720p/1080p/4k`); `imageCount=1` (`1–4`); `prefer_multi_shots=false`; `enable_audio=false`; `elements` max 7; no inputs.
- `kling-video-v3_0`: same fields as 3.0 Omni, with `elements` max 3; no inputs.
- `kling-video-v3_0_turbo`: required `prompt`; `duration=5` (`3–15`); `resolution=1080p` (`720p/1080p`); `imageCount=1` (`1–4`); `aspect_ratio=16:9`; no inputs.

The tool-level description forbids Elements for `text_to_video`. Never pass `elements` or `<<<id>>>`.

## `image_to_video`

- `kling-video-v2_6`: optional `prompt`; `duration=5` (`5/10`); `imageCount=1` (`1–4`); `resolution=1080p` (`720p/1080p`); `enable_audio=true`; required `first_image`, optional `tail_image`.
- `kling-video-o1`: required `prompt`; `duration=5` (`3–10`); `aspect_ratio=16:9`; `resolution=1080p`; `imageCount=1` (`1–4`); `elements` max 7; required `image_1`, optional `image_2` through `image_7`.
- `kling-video-v3_0_omni`: required `prompt`; `duration=5` (`3–15`); `aspect_ratio=16:9`; `resolution=4k`; `imageCount=1` (`1–4`); `prefer_multi_shots=false`; `enable_audio=false`; `elements` max 7; required `image_1`, optional `image_2` through `image_7`.
- `kling-video-v3_0`: optional `prompt`; `duration=5` (`3–15`); `resolution=4k`; `imageCount=1` (`1–4`); `prefer_multi_shots=true`; `enable_audio=false`; `elements` max 3; required `first_image`, optional `tail_image`.
- `kling-video-v3_0_turbo`: optional `prompt`; `duration=5` (`3–15`); `resolution=1080p`; `imageCount=1` (`1–4`); required `first_image`.

## `motion_control`

- `kling-video-v2_6`: optional `prompt` and `motionId`; required `motionDirection` (`image_direction/motion_direction`); `resolution=720p` (`720p/1080p`); `keepOriginalSound=true`; required input `image`, optional input `video`.
- `kling-video-v3_0`: same fields as 2.6 plus `elements` max 1; required input `image`, optional input `video`.

Provide exactly one motion source: `motionId` or input `video`. `image_direction` supports only 3–10 second motion; `motion_direction` follows the motion video.

The current Global `who_am_i` advertises `motion_control`, while some host connector `tools/list` responses expose only the four base generation tools. Call motion control only when it is present in the current Pi `tools/list`; report capability drift otherwise.
