# Changelog

All notable changes to this project are written here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

No release has been tagged yet. The earlier entries are grouped by the day of their commits, as `git log` gives them. `package.json` has said version 1.0.0 since the first commit.

## [Unreleased]

### Added

- Tests of the volume on a pyramid and a double pyramid, which have slanted sides.
- A test of the file format on a model made by hand.
- Tests of pairs, the CSV file, the order of the table and of the search, copied links, the cut at its ends, the skin and short rounds of the quiz.
- `CHANGELOG.md`, `CONTRIBUTING.md` and `SECURITY.md`.

### Fixed

- The stored quiz results are kept when one entry among them is damaged. Before, one round that was no round, or a missing list of rounds, made the page forget all results.

## 2026-12-31

### Added

- Cutting the body open in three directions.
- The size of each part and, where it can be measured cleanly, its volume, written by `tools/measure.mjs` into `model/sizes.json`.
- A table of all parts that can be sorted, searched and saved as CSV.
- Guided paths, one part at a time.
- A fuller quiz: three kinds of question, topics, weak parts and stored results.
- Links that open a part.
- Documentation pages, built from `README.md` and `docs/DOCUMENTATION.md` by `site/build.mjs`. The workflow fails when they are out of date.
- Checks of the sizes of the model in `research/`, and a research paper, `docs/PAPER.md`.
- Tests for the shapes, the sizes, the table, the search, the links, the cutting plane, the paths and the quiz.

### Changed

- The site was rebuilt as a tool and has a new look.

### Fixed

- Background calls are marked clearly, and every table has its headings.

## 2026-12-29

### Added

- A workflow that runs the tests on every push and pull request.
- `CNAME`, so the site has its own address, https://anatomy.aflah.xyz/.

### Changed

- The code is formatted.
- Sorting and name matching are explicit in the packing tool, and one of its patterns is written more clearly.
- The README links to the project's own address.

## 2026-12-28

### Added

- First version: 3D anatomy explorer with search and quiz.
