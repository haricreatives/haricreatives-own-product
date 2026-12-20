# CLAUDE.md

Project-wide guidance for Claude Code working in this repo. See [README.md](README.md)
for the architecture and run commands, and [docs/HARI-CREATIVES-PORTFOLIO-PROJECT-BRIEF.md](docs/HARI-CREATIVES-PORTFOLIO-PROJECT-BRIEF.md)
for the portfolio strategy.

## Natural photo motion (always applies)

> Ported from the Cursor rule `.cursor/rules/natural-photo-motion.mdc`.

Nature on Aurevia must move from the photograph itself. No drawn waves, leaves, or
weather. Cinematic motion comes out of the photographs. Aurevia stays a fictional
study: no invented prices, places, or claims that a form sends mail.

### Nature

- Water moves by displacing the water pixels already in the picture. Reflections may
  travel with that surface. The shore, buildings, and sky stay still.
- Trees and leaves move inside the photograph. The foliage pixels sway where they
  already are. Window frames, walls, furniture, and sky stay still.
- Mist follows the same rule: move the mist already in the picture. Do not paint it.

### Never add

- Sine-wave lines, stippled water, or illustrated ripples drawn on top of a photo.
- Leaf icons, particle sprites, circular cutouts, or any piece floated over the page.
- Colored shapes that are not pixels from the photo.
- A canvas tinted with invented greens and presented as the forest.

```tsx
// Bad: a designed wave painted over the picture
ctx.strokeStyle = "#e7f3f1";
ctx.lineTo(x, base + Math.sin(x) * 8);

// Good: the lake pixels themselves shift below the shore
gl_FragColor = texture2D(uPhoto, imageUv + wave * belowShore);
```

### Reduced motion

When `prefers-reduced-motion: reduce` is set, show the still photographs. No
displacement.
