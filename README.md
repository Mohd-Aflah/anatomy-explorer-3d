# 3D Anatomy Explorer

Turn a real human body in 3D, look inside it, and learn what each part does. The shapes come from an open anatomy dataset, not from an artist's guess.

![3D Anatomy Explorer screenshot](docs/screenshot.png)

**Live demo:** https://mohd-aflah.github.io/anatomy-explorer-3d/

## Features

- 62 parts in eight systems, from the skull to the coronary arteries
- Press a part to read what it does while the rest of the body fades to glass
- Search by name or by what a part does, such as "insulin"
- A quiz that asks you to find parts in 3D
- Show or hide whole systems
- Works with mouse, touch and keyboard, with nothing loaded from other sites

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

The tests check that every part has a fact, that the model is sound, and that organs sit on the correct side of the body.

## How it works

`tools/pack.mjs` merges about 1,000 dataset files into 62 named parts, simplifies them to 320,000 triangles and stores them in one compact file. The page draws them with Three.js and picks parts by casting a ray from the pointer.

More detail is in [docs/DOCUMENTATION.md](docs/DOCUMENTATION.md).

## Limits

- For learning, not medical advice
- The model is one adult male body. Real bodies vary
- Lung tissue, the spinal cord, the thyroid, nerves and most muscles are missing, because the dataset files used here do not include them as complete parts
- Small vessels and fine surface detail are simplified
- The facts are short summaries written for this project and have not been reviewed by a doctor

## Credits

- Body model: [BodyParts3D](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/desc.html), © The Database Center for Life Science, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changed here: parts were merged, simplified and coloured. `model/body.bin` stays under that licence
- 3D drawing: [Three.js](https://threejs.org), MIT licence (`vendor/THREE-LICENSE`)

## Support

Questions or bugs: [support@aflah.xyz](mailto:support@aflah.xyz)

## Licence and copyright

Copyright © 2026 Mohammed Aflah ([aflah.xyz](https://aflah.xyz)). Released under the [MIT Licence](LICENSE). Third-party parts keep their own licences.
