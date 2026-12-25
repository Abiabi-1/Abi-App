# R452: painted wolf ready, not live

- The owner sent the wolf picture (Vecteezy 76469582). It is not in the repository.
- `tools/wolf2d/script-274-hati2d.js`: stronger yawn (wider jaw, dark mouth behind it, eyes shut, head lifts).

## Status
- Tested on a private build with the painted wolf: r442, r443, r444, r446, r447, r448, r449, r450 pass. Still pictures viewed.
- Not live. Waits for: the address the owner opens (GitHub Pages also serves this repository), then the repository set to private.
- To publish: `tools/wolf2d/make.py <picture> cloud/art/hati2d.webp`, copy the painted 274 over `hub/script-274`, `node tools/gl/stills.cjs ast_aurora`, build, test, deploy.
- Not watched moving, not tested on a real iPhone or PC.
