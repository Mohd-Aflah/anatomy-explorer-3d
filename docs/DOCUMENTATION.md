# 3D Anatomy Explorer: documentation

## Files

| File | Purpose |
|---|---|
| `src/main.js` | The page, camera, picking and quiz |
| `src/facts.js` | Names, colours and facts |
| `src/body.js` | Unpacks the model |
| `model/body.bin` | Points and triangles |
| `model/body.json` | Where each part starts in `body.bin` |
| `tools/pack.mjs` | Builds the model from BodyParts3D |
| `test/body.test.js` | Tests |

## Changing a fact or colour

Edit `src/facts.js`. Each entry is `id: [name, colour, fact]`.

## Building the model again

1. From the [BodyParts3D download page](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html), get `partof_BP3D_4.0_obj_99.zip` and `partof_element_parts.txt`.
2. From `isa_BP3D_4.0_obj_99.zip`, take `FJ2428.obj` (heart wall) and `FJ2561.obj` (spleen) and put them with the others.
3. Run:

```bash
npm install --no-save meshoptimizer
node tools/pack.mjs path/to/obj-folder path/to/partof_element_parts.txt
```

To add a part, add a line to `LIST` in `tools/pack.mjs` and an entry in `src/facts.js`.

## File format

`body.bin` holds 16-bit points (x, y, z) followed by 16-bit triangle corners. A point in millimetres is `value / 65535 * span + lo`, with both numbers in `body.json`. X grows towards the left of the body, Y up, Z forward.

## Keyboard

Select the 3D view, then use the arrow keys to turn and `+` or `-` to zoom.

## Support

support@aflah.xyz

Copyright © 2026 Mohammed Aflah
