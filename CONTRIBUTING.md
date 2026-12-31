# Contributing

Thank you for helping. Small, tested changes are the easiest to take in.

## Set it up

You need Node.js. The workflow on GitHub uses version 22.

```bash
npm ci --ignore-scripts
```

This installs one package, `marked`, which builds the documentation pages. The site itself needs nothing.

## Check your change

The workflow runs these two commands on every push and pull request. Run them before you open a pull request:

```bash
npm run site -- --check
npm test
```

- `npm test` runs the tests in `test/` with the test runner of Node.js. They need no network and no keys. They read the model in `model/`.
- `npm run site -- --check` fails when the documentation pages are out of date.

There is no lint command. `.prettierrc` holds the settings for formatting: lines of up to 120 characters and single quotes.

## If you change the README or the documentation

The pages in `documentation/` are built from `README.md` and `docs/DOCUMENTATION.md`. Build them again and commit what changes:

```bash
npm run site
```

## If you change the code

- `src/body.js`, `src/shape.js`, `src/appearance.js`, `src/parts.js`, `src/search.js` and `src/quiz.js` have no dependencies and run in Node.js, so they can be tested without a browser. `src/viewer.js` needs WebGL and has no tests.
- Add a test that fails without your change. For a measurement, use a shape whose size is known from a formula.
- Facts are in `src/facts.js` and paths in `src/paths.js`. The documentation says how to change them. The tests check that every part has a fact and that every step of a path is a part of the model.

## If you change the model

- `docs/DOCUMENTATION.md` says how to build `model/body.bin` and `model/body.json` again. The body model keeps its own licence, CC BY 4.0. See the README.
- Then measure the parts again. The tests fail when `model/sizes.json` does not fit the model:

```bash
node tools/measure.mjs
```

- `node research/check.mjs` repeats the checks of the paper and writes `research/results.json`. Run it when a change could move those numbers, and say so in the pull request.

## Pull requests

- Keep one change to one pull request, and describe what it does and how you checked it.
- Note the change under "Unreleased" in `CHANGELOG.md`.
- For a security problem, do not open a pull request or a public issue. See [SECURITY.md](SECURITY.md).
