---
name: codex-imagegen
description: Generate or edit raster images by invoking the locally installed Codex CLI (`codex exec`) from DSH. Use when the user asks for an AI-generated image, illustration, photo, mockup, or an edit of an existing image and wants it produced by the local Codex CLI rather than another image provider. The generated image is saved into the workspace and its path is reported.
---

# Codex CLI image generation

Generate one image per call with the bundled script. It prepares an isolated Codex home inside the workspace, runs `codex exec`, and copies Codex's generated PNG into the workspace.

## Generate one image

```bash
bash .dsh/skills/codex-imagegen/scripts/codex-imagegen.sh "<prompt>" "<optional/output.png>"
```

- `prompt` — describe the subject, style/medium, composition, lighting, palette, any verbatim text, and what to avoid. The script asks Codex to use its own image-generation capability, so Codex handles prompt refinement and edits internally.
- `output` — optional destination inside the workspace. Defaults to `./codex-imagegen-<timestamp>.png`. Use a stable, descriptive filename when the image is a project asset.
- Reference images — set `CODEX_IMAGEGEN_REFS="ref1.jpg,ref2.jpg"` to attach them to the Codex call. Resolve paths against the calling skill's base directory when it supplies them.
- For several assets or variants, call the script once per asset. Do not batch distinct ideas into one prompt.

The script prints `IMAGE=<path>` (the workspace copy) and `SOURCE=<path>` (Codex's original). Report `IMAGE` to the user and display the image inline when a preview helps.

## Constraints

- Requires `codex` on `PATH` and a logged-in Codex account. Credentials are read from the real Codex home through a symlink; never print, copy, or embed tokens.
- Run from the workspace. Codex state lives in `.codex-imagegen-home/` under the current workspace because DSH's shell sandbox blocks writes to the real `~/.codex`. Keep that directory; it holds the originals.
- Do not edit `scripts/codex-imagegen.sh`. To edit an existing image, pass its path and the requested change in the prompt.
- If the script reports an error or produces no PNG, report the error and stop. Do not silently switch to a different image provider.

## Read next

- `references/prompting.md` — prompt structure and an example before composing a detailed request.
