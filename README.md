# 3D Anatomy Explorer

Turn a human body in 3D, take it apart, cut it open, and learn what each part does. The shapes come from an open anatomy dataset, not from an artist's guess.

![The body in 62 parts](docs/pictures/explore.png)

**Live:** https://anatomy.aflah.xyz/ · **Documentation:** https://anatomy.aflah.xyz/documentation/ · **Paper:** [docs/PAPER.md](docs/PAPER.md)

| The way of the blood, step by step | One part chosen, the rest faded | A quiz in 3D |
|---|---|---|
| ![The way of the blood, step by step](docs/pictures/paths.png) | ![One part chosen, the rest faded](docs/pictures/heart.png) | ![A quiz in 3D](docs/pictures/quiz.png) |

## Features

- 62 parts in eight systems, from the skull to the coronary arteries
- Press a part to read what it does while the rest of the body fades to glass. Show only this part, hide it, or choose how solid the rest stays
- Search by name or by what a part does, such as "insulin"
- Cut the body open in three directions with a slider
- Views from the front, back, left, right and above, and pictures with the author's name
- A table of all parts with their system, size and, where it can be measured cleanly, volume. Sort it, search it, save it as CSV
- Seven short paths, such as the way of the blood, of food and of air, one part at a time
- A quiz in 3D: find a part, name it, or choose its system. Choose the topics, repeat only your mistakes, and see your weak parts
- Links that open a part
- Works with mouse, touch and keyboard, with nothing loaded from other sites

## What was measured

- Body height estimated from 12 long bones of the model with published formulas: 171.2 cm on average, against 171.9 cm in the model. 10 of 12 estimates lie within the error stated for the formula
- The volumes of the left kidney, spleen and left adrenal gland are 71%, 79% and 146% of those of a published reference man, so they are the sizes of one body and not normal values
- 31 of 62 parts get no volume, because their surfaces are open or overlap

Tables, method and limits are in the [research paper](docs/PAPER.md).

## Run it

It is a static site, so any web server works:

```bash
npx serve .
```

Then open the address it prints. The body model is a 2.9 MB download.

## Test it

```bash
npm test
```

The tests check that every part has a fact, that the model is sound, and that organs sit on the correct side of the body. They measure every part again and compare the result with the sizes shown on the site. They also check the search, the links, the cutting plane, the paths, the quiz and the stored results.

## How it works

![Architecture of 3D Anatomy Explorer](docs/architecture.svg)

`tools/pack.mjs` merges about 1,000 dataset files into 62 named parts, simplifies them to 320,000 triangles and stores them in one compact file. `tools/measure.mjs` measures each part of that file. The page draws the body with Three.js and picks parts by casting a ray from the pointer. There is one 3D view: it moves to the page that is open, and draws only when something changes.

## Limits

- For learning, not medical advice
- The model is one adult male body. Real bodies vary, so its sizes are not normal values
- Lung tissue, the spinal cord, the thyroid, nerves and most muscles are missing, because the dataset files used here do not include them as complete parts
- The veins of the head and legs, and those from the lungs to the heart, are missing too
- Small vessels and fine surface detail are simplified
- 31 of the 62 parts have a volume. The others are not cleanly closed or are made of overlapping pieces
- Parts are surfaces without filling, so a cut shows their inner side and not tissue
- The facts and paths are short summaries written for this project and have not been reviewed by a doctor

## Documentation

| Page | What it answers |
|---|---|
| [Overview](https://anatomy.aflah.xyz/documentation/overview/) | What the explorer shows, and how its parts work together. |
| [Using it](https://anatomy.aflah.xyz/documentation/use/) | Looking, cutting, quiz rules, links and the keyboard. |
| [Model and sizes](https://anatomy.aflah.xyz/documentation/model/) | How the model was built, how it is stored, and how each size was measured. |
| [Run and test it](https://anatomy.aflah.xyz/documentation/run/) | Start it on your computer and run its tests. |
| [Code](https://anatomy.aflah.xyz/documentation/code/) | Where everything is, and how to change texts, colours and paths. |
| [Research paper](https://anatomy.aflah.xyz/documentation/paper/) | How far the sizes of this body model can be trusted. |
| [Limits](https://anatomy.aflah.xyz/documentation/limits/) | What is missing, what it must not be used for, and whose work it uses. |

The pages are built from this file and [docs/DOCUMENTATION.md](docs/DOCUMENTATION.md) by `node site/build.mjs`, and the tests fail when they are out of date.

## Credits

- Typefaces: see `kit/FONTS.md`. Icons: [Phosphor](https://phosphoricons.com), MIT Licence
- Body model: [BodyParts3D](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/desc.html), © The Database Center for Life Science, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changed here: parts were merged, simplified and coloured. `model/body.bin` stays under that licence
- 3D drawing: [Three.js](https://threejs.org), MIT licence (`vendor/THREE-LICENSE`)

## Support

Questions or bugs: [support@aflah.xyz](mailto:support@aflah.xyz)

## Licence and copyright

Copyright © 2026 Mohammed Aflah ([aflah.xyz](https://aflah.xyz)). Released under the [MIT Licence](LICENSE). Third-party parts keep their own licences.
