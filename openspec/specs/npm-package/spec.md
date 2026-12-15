# npm-package Specification

## Purpose
Defines the names a consumer installs, imports and runs the published package by, and the names the release publishes it under.

## Requirements

### Requirement: Package identity
The package SHALL be named `@brunosouzas/signwright`, with `publishConfig.access` `public`, `repository.url` `git+https://github.com/brunosouzas/signwright.git` and `homepage` `https://github.com/brunosouzas/signwright#readme`. It SHALL export the subpaths `.`, `./react`, `./fonts`, `./motion`, `./scroll`, `./scroll.css`, `./iso`, `./tokens`, `./tokens.css`, `./tokens.json` and `./package.json`.

#### Scenario: Manifest identity
- **WHEN** `package.json` and `package-lock.json` are read
- **THEN** the name is `@brunosouzas/signwright` in both (the lock's root and its `packages[""]` entry), `repository.url` and `homepage` are the values above, `publishConfig.access` is `public`, and the keys of `exports` are exactly those eleven

#### Scenario: Subpaths of the installed package
- **WHEN** the packed build is installed into an empty project and each of the eleven subpaths of `@brunosouzas/signwright` is resolved
- **THEN** every one resolves to a file inside `node_modules/@brunosouzas/signwright/`

#### Scenario: Old name does not resolve
- **WHEN** that project, holding only `@brunosouzas/signwright` and its dependency, imports `signwright` or `@brunosouzas/design-system`
- **THEN** each import fails with `ERR_MODULE_NOT_FOUND`

### Requirement: Installed cover command
The package's `bin` SHALL hold exactly one command, `signwright-cover`, which runs the cover command of "Cover command" (`cover-cli`). It SHALL hold no `brunosouzas-cover` alias.

#### Scenario: The command runs
- **WHEN** `node_modules/.bin/signwright-cover` of the installed package builds the `spec-driven-development` fixture
- **THEN** it prints `wrote <file.svg>`, exits 0 and the file equals the committed golden byte for byte

#### Scenario: No old command
- **WHEN** the installed package's `bin` and the project's `node_modules/.bin/` are read
- **THEN** `bin` has only the key `signwright-cover` and `node_modules/.bin/brunosouzas-cover` does not exist

### Requirement: Fonts found by the package name
`embedFonts` SHALL read the font files from the `fonts/` beside the nearest `package.json` above its module whose `name` is `@brunosouzas/signwright`. When there is none, a call that needs a face SHALL reject with an error that starts `cannot find the fonts/ folder of @brunosouzas/signwright above`.

#### Scenario: Fonts of the installed package
- **WHEN** `embedFonts` of `@brunosouzas/signwright/fonts`, in the installed package, gets a tree with one IBM Plex Sans text
- **THEN** it resolves to a tree whose `style` holds one `@font-face`

#### Scenario: No package of that name above the module
- **WHEN** a copy of the installed package, placed beside it in the same `node_modules` (so `harfbuzzjs` resolves) and whose manifest name is `signwright`, gets the same call
- **THEN** the call rejects with an error that starts `cannot find the fonts/ folder of @brunosouzas/signwright above`

### Requirement: Release publishes signwright
The release SHALL pack the tarball `brunosouzas-signwright-<version>.tgz` and hand it to `scripts/release-publish.sh`, which SHALL ask npm about `@brunosouzas/signwright@<version>` before it publishes, with public access. The script holds the name as a constant, which SHALL equal the `name` in `package.json`. An answer other than found or `E404` stops the release.

#### Scenario: Tarball handed to the publish script
- **WHEN** the publish step of `release.yml` runs with tag `v0.1.0`
- **THEN** the script gets `release/brunosouzas-signwright-0.1.0.tgz` and the integrity file

#### Scenario: npm asked under the manifest name
- **WHEN** the publish script runs for `v0.1.0` and npm answers `E404`
- **THEN** it called `npm view @brunosouzas/signwright@0.1.0 dist --json`, `@brunosouzas/signwright` being the name in `package.json`, before `npm publish`

#### Scenario: npm cannot answer
- **WHEN** npm answers `E401`
- **THEN** the script exits 1, its message names `@brunosouzas/signwright@0.1.0`, and nothing is published

#### Scenario: Scoped package published public
- **WHEN** npm answers `E404` and the publish script publishes
- **THEN** `npm publish` gets `--provenance --access public --ignore-scripts`

### Requirement: Renamed release app's tag push
`release.yml` SHALL name `brunosouzas-signwright-release[bot]` as the release app, so a tag that actor pushes releases nothing, because the run that created it is already releasing. A tag pushed by any other actor, the app's former bot name included, goes to the tag check.

#### Scenario: Tag pushed by the app
- **WHEN** release detection gets a tag push by `brunosouzas-signwright-release[bot]`
- **THEN** it answers `release=false`

#### Scenario: Tag pushed under the former bot name
- **WHEN** release detection gets a tag push by `brunosouzas-design-system-release[bot]`
- **THEN** it answers `release=true`

#### Scenario: Workflow names the app
- **WHEN** `release.yml` is read
- **THEN** its detect step sets `RELEASE_APP_BOT: brunosouzas-signwright-release[bot]` and passes `github.actor` to detection

### Requirement: Motion subpath with React only
The subpath `./motion` SHALL export the circuit board module (`src/brand/circuit/`) and work in a project that has React and no Remotion; the package adds no dependency or peer for it.

#### Scenario: Board drawn from the installed package
- **WHEN** a project with the packed build and React, and without `remotion`, imports `Trace`, `Queue` and `STROKE` from `@brunosouzas/signwright/motion` and renders a `flow` trace at progress 1 and a queue with 2 messages to static markup
- **THEN** the import succeeds, `STROKE.flow` is 7, the trace has a path with `stroke-width="7"` and the queue has five cells

#### Scenario: No new dependency
- **WHEN** `package.json` is read
- **THEN** `dependencies` is still only `harfbuzzjs` and `peerDependencies` is still only `react`, optional

### Requirement: Scroll subpaths
The subpath `./scroll` SHALL export `scrollStories` and load in a project without React, also on a server with no page; `./scroll.css` is its stylesheet, and every variable it reads that starts with `--ds-` is in `tokens.css`, except the `--ds-scroll-ratio` the script sets. The package adds no dependency or peer for them.

#### Scenario: Loaded on a server
- **WHEN** a project with the packed build and no React imports `@brunosouzas/signwright/scroll` in Node
- **THEN** the import succeeds and `scrollStories` is a function

#### Scenario: Variables of the stylesheet
- **WHEN** the installed `scroll.css` and `tokens.css` are read
- **THEN** each `--ds-` variable of the first, `--ds-scroll-ratio` aside, is declared in the second
