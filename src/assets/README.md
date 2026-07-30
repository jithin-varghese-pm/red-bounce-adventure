# assets

This game ships **no binary assets** - no sprite sheets, images, fonts, or
audio files. Everything is generated at runtime:

- **Graphics** are drawn procedurally on the HTML5 Canvas (see `src/entities`
  and `src/ui`).
- **Sounds** are synthesised with the Web Audio API (see
  `src/utils/AudioSynth.ts`).

This keeps the project 100% original and free of any copyrighted content.
