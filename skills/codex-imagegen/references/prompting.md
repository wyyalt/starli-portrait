# Prompting for Codex image generation

Compose a short, concrete spec. The Codex CLI runs its own image skill, which refines the wording; your job is to remove ambiguity, not to pad the prompt.

## Structure

```
Subject: <who or what is the focus>
Style/medium: <photoreal, flat illustration, 3D render, watercolor, ...>
Composition: <framing, camera angle, placement, negative space>
Setting: <environment and background>
Lighting/mood: <light source, time of day, atmosphere>
Palette: <main colors>
Text: "<exact text, if any>"     # keep verbatim; Codex renders it literally
Constraints: <what must stay true>
Avoid: <what must not appear>
```

Include only the lines that matter. For an edit of an existing image, add the input path and state invariants explicitly, e.g. `Change only the sky; keep the subject, pose, and framing unchanged.`

## Example

```
Subject: a small paper-boat on a calm lake at dusk
Style/medium: flat vector illustration, clean edges, no gradients
Composition: wide, centered boat in the lower third, large empty sky
Setting: still lake with distant hills
Lighting/mood: soft warm dusk, quiet
Palette: indigo, amber, muted teal
Constraints: no people, no visible brand marks
```

## Practical notes

- One asset per call; use separate calls for distinct subjects or variants.
- Ask for a transparent background when the image must composite over another design.
- If a specific filename matters, pass it as the second script argument instead of renaming later.
