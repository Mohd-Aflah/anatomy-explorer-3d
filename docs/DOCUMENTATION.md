# 3D Anatomy Explorer: documentation

## Files

| File | Purpose |
|---|---|
| `src/main.js` | The page: connects the parts below |
| `src/viewer.js` | The 3D view: camera, picking, cutting, names, pictures |
| `src/appearance.js` | How strongly each part is drawn, and the cutting plane |
| `src/facts.js` | Names, colours and facts |
| `src/paths.js` | The guided paths |
| `src/quiz.js` | Questions, results and weak parts |
| `src/search.js` | Search and links |
| `src/parts.js` | The table of parts and its CSV file |
| `src/shape.js` | Measures a part from its triangles |
| `src/body.js` | Unpacks the model |
| `src/style.css` | What only this site needs |
| `model/body.bin` | Points and triangles |
| `model/body.json` | Where each part starts in `body.bin` |
| `model/sizes.json` | Size and volume of each part |
| `tools/pack.mjs` | Builds the model from BodyParts3D |
| `tools/measure.mjs` | Writes `sizes.json` |
| `kit/`, `site/` | Shared frame and styles, and the script that writes the menu and the documentation pages |
| `documentation/` | The pages that script wrote |
| `research/check.mjs`, `research/results.json` | The checks in the paper and their results |
| `docs/PAPER.md` | The research paper |
| `test/` | Tests |

## Looking inside

Press a part to choose it. The rest turns to glass, and a slider sets how solid it stays. **Show only this** removes everything else, **Hide** takes the part away so that you can see behind it, and **Show everything** brings all parts back.

Under **Cut open**, choose a direction and move the slider. Only the part of the body on one side of the cut is drawn, and **Keep the other half** changes the side. What has been cut away cannot be pressed.

Left and right always mean the left and right of the body, as in medicine. When the body faces you, its left side is on your right.

## Quiz

A round has 5, 10, 20 or all parts except the skin, and asks each part once. There are three kinds of question: find a part in 3D, name the marked part, and choose the system it belongs to.

Only the first try counts. In a search question, a wrong part is named and hidden, and you go on looking. Many parts lie deep inside, so **Look deeper** lets you press parts away without giving an answer.

For names, the wrong choices come from the same system first. The page keeps how often each part was right or wrong and the last ten rounds. Weak parts are those you got wrong, the lowest share of right answers first. **Only parts I got wrong before** makes a round from them.

## Changing a fact or colour

Edit `src/facts.js`. Each entry is `id: [name, colour, fact]`.

## Changing a path

Edit `src/paths.js`. Each step is `[part, text]`. The tests check that every part exists. Where something on the way is not in the model, the text should say so.

## How sizes are measured

`tools/measure.mjs` reads the finished model, so the sizes are those of what you see, after simplifying.

- **Width, height and depth** are those of a box around the part, along the directions of the body. A slanted bone is longer than its box is high
- **Pairs:** if all pieces of a part lie clearly left or right of the middle, only the left side is measured
- **Volume** is what the outer surface encloses. The stomach therefore counts with its inside. The skin is modelled as a thin layer with two sides, so its volume is that of the layer
- **No volume** is given when an edge does not join exactly two triangles, or when two pieces share space, because that space would be counted twice

Run it again after changing the model:

```bash
node tools/measure.mjs
```

## Building the model again

1. From the [BodyParts3D download page](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html), get `partof_BP3D_4.0_obj_99.zip` and `partof_element_parts.txt`.
2. From `isa_BP3D_4.0_obj_99.zip`, take `FJ2428.obj` (heart wall) and `FJ2561.obj` (spleen) and put them with the others.
3. Run:

```bash
npm install --no-save meshoptimizer
node tools/pack.mjs path/to/obj-folder path/to/partof_element_parts.txt
```

To add a part, add a line to `LIST` in `tools/pack.mjs` and an entry in `src/facts.js`, then run `node tools/measure.mjs`.

## File format

`body.bin` holds 16-bit points (x, y, z) followed by 16-bit triangle corners. A point in millimetres is `value / 65535 * span + lo`, with both numbers in `body.json`. X grows towards the left of the body, Y up, Z forward.

## Links and what is kept

**Copy link** makes an address such as `https://anatomy.aflah.xyz/?part=heart`.

The browser keeps your quiz results and the theme. Nothing is sent anywhere. **Delete my results** on the quiz page removes the results.

## Keyboard

Select the 3D view, then use the arrow keys to turn and `+` or `-` to zoom. Parts can be chosen through the search and the table. Search questions of the quiz need a pointer or a finger, the other two kinds do not.

## Support

support@aflah.xyz

Copyright © 2026 Mohammed Aflah
