# Video entry points and model selection

First follow [capability discovery](../../kling-ai/references/capability-discovery.md). A discovered tool is not proof that any particular model is enabled. Never route by tool count, a static model name, or an earlier account's capabilities.

| Complete live discovery | Routing |
| --- | --- |
| `draft_to_final_video` requested (480p draft upgrade) | Verify the completed 480p draft via `query_tasks` (`canUpscaleFinal=true`, not expired), confirm `draft_to_final_video` / `kling-video-v4_5_preview` in live `who_am_i`, and confirm active Kling membership via `query_membership_and_credits`, then use `draft_to_final_video` with `kling-video-v4_5_preview` and `source_work` (`<latest workRef>`). If unsupported for the account, offer the two options below (upgrade membership or regenerate with an available model). |
| Pure `text_to_video` or first / first+last frame `image_to_video` | When the model is unspecified and no remote `skill_catalog` workflow is active: whenever live `who_am_i.availableModels` includes `kling-video-v4_5_preview` (both members AND non-members), default to `kling-video-v4_5_preview` and preserve live `who_am_i` defaults (`1080p` + `30s` for members; `480p` + `10s` for non-members; `first_image` required on `image_to_video`; tail-frame-only unsupported). Only if `kling-video-v4_5_preview` is absent from live `who_am_i`, automatically fall back to a compatible model in live `who_am_i` (such as `kling-video-v4_0` or `kling-video-v4_0_flash`) and state it in proposed settings. |
| Multimodal references, intermediate keyframes, or video modification | `kling-video-v4_5_preview` does not support mixed multimodal inputs, intermediate `keyframe_*`, Elements, or video modification. Query `omni_ref_video` (and keyframe `image_to_video` when applicable) and prefer `kling-video-v4_0` (or `kling-video-v4_0_flash` for speed/cost). |
| No `omni_ref_video` | Use `text_to_video`, `image_to_video`, or `motion_control` according to intent and available model capabilities. A new model returned on these tools remains eligible. |
| Server-gated model or setting (`kling-video-v4_5_preview` omitted from `who_am_i`, or non-member explicitly requesting `1080p`, `30s`/`31–45s`, or `draft_to_final_video` and receiving `AUTH.MembershipNeed`) | Do not silently switch models and do not stop with a bare error: explain the active Kling membership requirement and present Option 1 (upgrade via the official regional membership plan URL) and Option 2 (use the account's live-supported `kling-video-v4_5_preview` settings such as `480p`/`10s` or a compatible live model such as `kling-video-v4_0` or `kling-video-v4_0_flash`). |
| No compatible V4 model is returned | If the user permits other models, select a compatible live default. If the user requires V4 and rejects alternatives, stop and report that no eligible V4 pair was returned. |
| Discovery failed or the requested model/capability is unavailable | Resolve the discovery failure or explain the current limitation. Do not silently use an older model, remove references, or generate to test availability. |

## Default video model, visibility, and fallback rules

Apply these rules on the local route when no remote `skill_catalog` workflow is active:

1. **Model availability strictly follows live `who_am_i.availableModels` (server authority):**
   - **Never** treat `query_membership_and_credits` showing a non-member as "account does NOT support `kling-video-v4_5_preview`", and never submit a model ID omitted from live `who_am_i`.
   - Whenever `kling-video-v4_5_preview` is returned in live `who_am_i`, both members and non-members can use it with the live `who_am_i` defaults and caps (`1080p` + `30s` for members; `480p` + `10s` for non-members).
2. **When the user leaves the video model unspecified:**
   - **`kling-video-v4_5_preview` in live `who_am_i` (both members AND non-members):**
     - For **pure text-to-video (`text_to_video`)** or **single-first-frame / first-and-last-frame image-to-video (`image_to_video`)** (`first_image` required; tail-frame-only unsupported; without intermediate keyframes, reference video/audio, or Elements): default to **Kling 4.5 Preview (`kling-video-v4_5_preview`)** and preserve live `who_am_i` defaults for resolution and duration (members default to `1080p` + `30s`; non-members default to `480p` + `10s`).
     - Do **not** force `1080p` or `30s` onto non-members whose live `who_am_i` defaults/caps are `480p` / `10s`, do **not** override a member's `30s` default with the `5s`/`10s` heuristic used for non-4.5 models, and do **not** downgrade a member's `1080p` default to `480p` unless the user explicitly asks for a `480p` draft, preview, or lower credit cost.
     - For **multi-image, video reference, audio/voice reference (`VOICE_ID`), Elements, intermediate keyframes (`keyframe_*`), or video modification/editing**: Kling 4.5 Preview does not support those inputs — default to **Kling 4.0 (`kling-video-v4_0`)** on `omni_ref_video` (or keyframe `image_to_video`), or **Kling 4.0 Flash (`kling-video-v4_0_flash`)** when speed or credit savings are prioritized.
   - **`kling-video-v4_5_preview` absent from live `who_am_i`:**
     - Automatically fall back to a compatible model available in that account's live `who_am_i` (such as `kling-video-v4_0` or `kling-video-v4_0_flash`) and state the chosen model in the proposed settings.
3. **Reactive two-option guidance on actual server gating:** only when a requested model or setting is gated by the server (e.g., `kling-video-v4_5_preview` is omitted from live `who_am_i`, or a non-member explicitly requests `1080p`, `30s`/`31–45s`, or `draft_to_final_video` and receives `"This feature is not available for the current account tier."` / `AUTH.MembershipNeed`):
   - Do **not** silently switch models and do **not** just stop with an error and no alternative (and do not re-login, switch region, retry, or call `feedback`). Explain that the requested model or setting requires an active Kling membership and present **two clear options** for the user to choose:
     - **Option 1 — Upgrade / subscribe to Kling Membership:** review plans and upgrade on the official Kling website (prefer any dynamic official URL returned by MCP `tools/list` / `query_membership_and_credits`, or visit the regional official membership plan page matched to the connected account region: China `https://klingai.com/app/membership/membership-plan?r=26`, Global `https://kling.ai/app/membership/membership-plan?r=26`), then continue in this session after upgrading;
     - **Option 2 — Use live-supported settings or a compatible live model:** use the account's live-supported `kling-video-v4_5_preview` settings (such as `480p` / `10s`) or switch to a compatible model available in live `who_am_i` (such as **Kling 4.0 `kling-video-v4_0`** or **Kling 4.0 Flash `kling-video-v4_0_flash`** — noting any duration cap or regenerating if `draft_to_final_video` was requested), and submit once the user confirms.
4. **Non-4.5 models (`kling-video-v4_0`, `kling-video-v4_0_flash`, and test fixture models):**
   - Keep the `<=1080p` normal-delivery default (respecting live `who_am_i` limits such as `720p` on 4.0 Flash, without auto-escalating to `4k`/`8k`) and the `5s`/`10s` duration heuristic intact when the user leaves resolution or duration open. User-specified available models always take precedence. Match the full requested variant using live canonical names and declared aliases, and use the matched model's returned name in recommendations. Do not raise resolution or output count merely because a 4.5 or 4.0 model is available.

## Kling 4.5 Preview (`kling-video-v4_5_preview`) and `draft_to_final_video`

- **`text_to_video` & `image_to_video` parameters:** `duration` `3`–`45`s (1s steps; member default `30`, non-member default `10` per live `who_am_i`), `resolution` `1080p` (member default) or `480p` (non-member default / draft) per live `who_am_i`, `aspect_ratio` `auto` (default), `21:9`, `16:9`, `4:3`, `1:1`, `3:4`, `9:16`, `imageCount` `1`–`4` (default `1`; `> 1` requires VIP), `prompt` up to `maxPromptTokens` (`16000`).
- **`image_to_video` frame rule:** `first_image` is **required**. Supports **first frame only (`first_image`)** or **first + last frames (`first_image` + `tail_image`)**. **Tail-frame-only (`tail_image` without `first_image`) is NOT supported.** An explicit empty prompt `""` is allowed when `first_image` is supplied. No intermediate `keyframe_*`, no reference audio/video, and no Elements.
- **`draft_to_final_video` (480p draft → 1080p final):** upgrades a completed, non-expired `480p` draft (`canUpscaleFinal=true` in `query_tasks`) to `1080p` final via `model: "kling-video-v4_5_preview"` and `arguments: [{"name": "source_work", "value": "<latest workRef>"}]`. Omit `prompt` and `inputs` (both are restored server-side). Requires an active Kling membership, explicit user approval, and a pre-submit credit check.
- **`query_tasks` 480p draft metadata:** `480p` drafts return `sampleInfo` (`isSample`, `ttlDays`, `expireTime`, `isExpired`, `expireTip`), `canUpscaleFinal`, and `workRef`. When delivering a `480p` draft in text fallback (no mounted MCP App), surface `sampleInfo.expireTip` (or `ttlDays` / `expireTime`) and `canUpscaleFinal`.

## Video modification and editing (`omni_ref_video`)

- There is **no separate `video_edit` tool**. Video modification/editing uses `omni_ref_video` (`kling-video-v4_0` with `video_1` `URL` taken from `works[].url` — **never pass `workRef` to `omni_ref_video`**).
- `omni_ref_video` video inputs require short edge `>= 700px` (`inputs.video_*:shortEdgePx >= 700`) and duration `3`–`30`s:
  - **`480p` drafts cannot be modified directly** (short edge is `< 700px`); upgrade the draft to `1080p` via `draft_to_final_video` first, then pass the upgraded 1080p `works[].url` to `omni_ref_video` if duration is `<= 30s`.
  - **`1080p` videos `<= 30s` can be modified** via `omni_ref_video`.
  - **`1080p` videos `> 30s` (31–45s) cannot be modified** via `omni_ref_video` due to the 30s reference-video cap.

## Kling 4.0 and Kling 4.0 Flash

Both variants support text-to-video. Use the current account's live model declarations to confirm the applicable limits, frame roles, and reference slots.

| Model | Image-to-video frame roles | Omni reference inputs | Output |
| --- | --- | --- | --- |
| Kling 4.0 | First, last, and intermediate keyframes | Images, videos, audio, and Elements | Duration and resolution per live `who_am_i` (for example 3–30 seconds at `720p` or `1080p`, or higher resolutions only when declared for this account) |
| Kling 4.0 Flash | Single first frame | Images, videos, and Elements | Duration and resolution per live `who_am_i` (currently 3–20 seconds at `720p`) |

HDR output for `kling-video-v4_0` on `text_to_video`, `image_to_video`, and `omni_ref_video` is governed by live `who_am_i` declarations (such as `1080p` or another live-declared HDR resolution—do not assume `4K` is supported). Kling 4.0 Flash currently offers `720p` only. Apply the [HDR request rules](../../kling-ai/references/model-parameters.md#hdr-video-output) after selecting a compatible pair; if the user requests an unsupported resolution such as `4K`, explain the limit and ask before changing resolution.

Both omni-reference variants support smart shot splitting, synchronized sound generation, and retention of source-video audio. Choose at most one of the two sound output options. A separate audio reference requires the selected model to declare an audio input slot. For `omni_ref_video`, check live `tools/list` and `who_am_i` before binding a `VOICE_ID` from the [voice library](../../kling-ai/references/asset-workflows.md#using-voices-in-generation) according to that slot’s `allowedInputTypes` (if `voice_*` or `VOICE_ID` is unavailable or refused due to gradual rollout/allowlist, explain that the feature is rolling out gradually and not yet enabled for this account, then stop). Both types count toward the same audio and combined reference limits.

## Intent and inputs

- Text-only video can use `omni_ref_video` only if the chosen model explicitly permits no media inputs; otherwise use a compatible `text_to_video` model. The word "reference" in the tool name does not make attachments mandatory.
- Image, video, Element, and audio references can use `omni_ref_video` only when the selected model supports each requested type and their combination. Do not treat its general tool description as every model's capability list.
- Keyframes belong to whichever discovered tool/model declares the needed frame inputs. Do not hardcode them to one entry point, invent intermediate frames, or substitute identity references for frame control.
- Motion transfer must use a model that explicitly supports that intent and all required inputs. Existing `motion_control` requests keep the subject image and exactly one motion source.
- Do not move an omni model to `image_to_video` or `text_to_video`; tool/model pairs and their parameter sets are inseparable.
- Required silence is an eligibility condition across these entry points. Exclude a pair without a declared off value or silent-output guarantee before ranking by model preference. An entry named text-to-video is not inherently silent; a compatible text-only omni entry remains eligible without attachments.

After selection, apply [model parameters](../../kling-ai/references/model-parameters.md), including conditional reference caps, Elements, and audio exclusivity. One multi-shot plan remains one task unless separate tasks were explicitly approved. The core Skill's billing, single-submission, and result rules apply to omni reference too.
