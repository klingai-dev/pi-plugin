# Parameters for the selected model

Read after [capability discovery](capability-discovery.md). Use the chosen tool/model pair's complete live `arguments`, `inputs`, defaults, enums, and conditional constraints. These rules do not supply a static model or specification table.

## Request and output settings

- Treat the model's arguments and inputs as field allowlists. Satisfy required fields and dependencies; omit undeclared fields and irrelevant optional fields. When there are no inputs, omit `inputs` unless the tool schema requires otherwise.
- Pass each argument name once and encode numbers, booleans, and JSON arrays as required by the tool schema. Use only exact enum values. Rebuild the request when changing models; do not carry over the previous model's fields.
- Honor explicit user settings first, then the selected creative workflow's settings, only within legal choices and compatible defaults. Apply bundled quality/model preferences only on the local route under [workflow routing](workflow-routing.md). Never use prompt text to simulate an unsupported resolution, input, or sound capability. Unsupported required settings need resolution before submission.
- Bind each explicit setting to its declared argument or verify that the model fixes it at the requested value. Duration in the prompt alone leaves the duration setting at its default.
- Pass an explicit aspect ratio when the selected model supports it with the given inputs, including a first frame. If no ratio was requested, follow the live rule for preserving the first frame or choose a legal ratio from the destination or compatible default. Use automatic ratio only with compatible inputs. If the model has no ratio field, check that its fixed behavior satisfies any required ratio.
- Duration must accommodate action, dialogue, pauses, and the ending within live limits. Do not delete dialogue, speed it up, or split it into multiple paid tasks to hide a conflict. On `kling-video-v4_5_preview` (`duration` `3`–`45`s, 1s steps), preserve the live `who_am_i` defaults (`1080p` and `30s` for active members, `480p` and `10s` for non-members) whenever the user leaves resolution or duration unspecified — do not force `1080p` or `30s` onto non-members whose live `who_am_i` defaults/caps are `480p` / `10s`, do not override a member's `30s` default with the `5s`/`10s` heuristic used for non-4.5 models, and do not downgrade a member's `1080p` default to `480p` unless a draft / preview / lower credit cost is explicitly requested.
- For images and videos, content-expanding defaults must respect the user's intent: if declared and supported, explicitly select one result, a single continuous shot, and no generated sound unless the request calls for more. This includes fields such as `imageCount` (on `kling-video-v4_5_preview`, `1`–`4` with default `1`, and `> 1` requiring VIP), `prefer_multi_shots`, `enable_audio`, and `enable_asmr` only when that model declares them. If the model cannot meet the requested output structure or silence, explain the limitation.
- Respect single-value enums: if `prefer_multi_shots` is declared and allows only `true`, never send `false`. Whether to omit an optional field follows the live schema and its default. This field describes smart shot splitting; its presence does not prove that every output must contain multiple shots. Neither omitting it nor choosing an entry point without it guarantees a single shot. Describe a continuous-shot prompt as the requested intent, not a guaranteed result; do not recommend another entry point as a guarantee without an explicit live capability. Do not infer an output guarantee or switch models solely from this field.

### Binding example

When the live outer schema uses an array of name/value pairs, a request for a
7-second, 9:16 clip needs separate entries like these, provided the selected model
declares both values:

```json
{
  "arguments": [
    {"name": "prompt", "value": "The creative description..."},
    {"name": "duration", "value": "7"},
    {"name": "aspect_ratio", "value": "9:16"}
  ]
}
```

Add the requested resolution, count and sound controls in the same format when
declared. Do not nest those settings inside the prompt item or encode the whole
request as its text. Keep reference inputs in the outer schema's input slots.
Before sending, compare every explicit requirement with the actual serialized
value or supported input; build the result summary from those values afterward.

### HDR video output

- When the user requests HDR output, the selected pair must declare `hdr` with the value `hdr`. Pass `{"name": "hdr", "value": "hdr"}` in `arguments` and explicitly pass a live-declared HDR-compatible `resolution` from `who_am_i` (such as `1080p`, or another HDR resolution declared for this account). Do not assume `4k` is supported unless `who_am_i` declares it. Prefer `1080p` when the user leaves the resolution open and the account supports it.
- The declared default `none` leaves HDR off. Preserve that default when HDR is unspecified. Treat lighting and contrast cues in the prompt as visual style, and use the `hdr` argument for the file's output mode.
- If the user requests both HDR and `720p`, or requests an unsupported resolution (such as `4K` or `8K`) or a model that cannot deliver HDR at the requested resolution, explain the live limit and ask before changing resolution or settings — never silently downgrade.
- Apply input dynamic-range constraints independently. In Kling 4.0 omni reference, direct `video_*` inputs require SDR even for an HDR output. Ask for an SDR version if a required direct reference is HDR.

## References and Elements

Apply only when using actual/required reference inputs or Elements. Read [asset workflows](asset-workflows.md) for lookup and upload operations.

- Check each required asset against its declared input slot and prompt reference 1:1. Keep approved order and fixed frame roles. When slots are interchangeable, bind a clear face or complete product to `image_1` before detail shots. Keep a compatible source video bound directly. Distinguish first/tail frames, identity/product references, style, motion, and source material for editing. Follow the selected model's binding syntax; do not copy syntax from another model.
- For keyframes, preserve frame order and describe transitions. Do not invent intermediate-frame slots, timestamps, or a frame-count formula. A first frame controls the opening, not all subsequent camera movement. On `kling-video-v4_5_preview` (`image_to_video`), `first_image` is mandatory: use `first_image` alone or `first_image` + `tail_image` (`tail_image` without `first_image` is not supported; explicit empty `prompt: ""` is allowed with `first_image`; intermediate `keyframe_*`, reference audio/video, and Elements are not supported).
- For `draft_to_final_video`, refresh the completed `480p` draft via `query_tasks` to verify `canUpscaleFinal=true` and non-expiration (`sampleInfo.isExpired` is not `true`), then pass `model: "kling-video-v4_5_preview"` and `arguments: [{"name": "source_work", "value": "<latest workRef>"}]`, omitting `prompt` and `inputs` (restored server-side).
- For video modification/editing, there is no `video_edit` tool: use `omni_ref_video` (`kling-video-v4_0`) and pass the source video's `works[].url` (never `workRef`) in `video_1` (`inputType: "URL"`). `omni_ref_video` requires `inputs.video_*:shortEdgePx >= 700` and 3–30s duration (`480p` drafts must first be upgraded to `1080p` via `draft_to_final_video`; `1080p` videos `<= 30s` can be modified; `1080p` videos `> 30s` cannot be modified).
- Validate accepted resource origin, format, size, dimensions, and per-resource/total duration from live constraints. Inspect actual metadata when possible; never claim validation based only on filenames. Do not silently remove required assets after an upload failure or to fit a limit.
- Call `element_get` before reuse and check the actual resource type. The model must declare both the binding argument and support for that Element type. Follow `elementSupport` restrictions on image/video types, individual and total counts, and conditions when reference video is present. An Element does not replace required image inputs; a video Element's cover is not a substitute for the video resource.
- Check `maxItems` and `combinedItemCap` when declared. For `combinedItemCaps[]`, evaluate `whenAnyInputPrefixes` and `whenNoneInputPrefixes` against actual inputs, and satisfy every applicable cap. Count actual items, not the highest numbered slot; count Elements as specified. Library storage capacity is separate from the number of references allowed in one generation.
- Preserve the motion-control requirement for a subject image and exactly one supported motion source. Do not use a preview URL in place of a motion ID.

## Audio generation and editing

Use the [audio workflow](../../kling-ai-generate-audio/SKILL.md) for fast/pro output, eligible professional source works, consecutive voice slots and serial downloads. For an edit, refresh the completed work and use its current `workRef` as the `source_work` argument. Bind selected voice IDs only to slots whose `allowedInputTypes` include `VOICE_ID`.

## Sound in video

For required silence, select a pair with declared settings that turn off all
applicable sound sources or an explicit silent-output guarantee. Missing audio
fields leave sound behavior unknown. Omitting an optional music prompt alone
gives no guarantee of silence.

- Distinguish newly generated sound, preserved source-video audio, silence, dialogue, and narration. Follow live `who_am_i` (`description`, `arguments[]`) for audio/SFX behavior (including prompt-driven native audio when no separate audio toggle is declared), and map parameter fields only to declared controls and values; a tool-level audio description does not establish support for every model.
- If the model makes `enable_audio` and `keepOriginalSound` mutually exclusive, never enable both. Only send either field if declared. Explain incompatible user requirements rather than hiding the conflict in the prompt.
- Audio references use only declared audio slots, formats, duration limits, and reference syntax. Never pass audio through image/video slots or assume that accepting audio guarantees voice cloning or exact speech.
- Preserve user-supplied dialogue verbatim, including speaker, language, tone, and order. Narration does not become on-screen dialogue, and dialogue does not automatically authorize subtitles or slogans.
- Check timing and audio intent against the prompt and actual parameters before submission. After generation, claim sound or dialogue QA only after inspecting the real audio track; a cover or silent preview is insufficient.

The [archived Global model snapshot](global-model-snapshot.md) records the August 2026 audit. Discover the current account’s capabilities before selecting settings.
