## MODIFIED Requirements

### Requirement: Package identity
The package SHALL be named `@brunosouzas/signwright`, with `publishConfig.access` `public`, `repository.url` `git+https://github.com/brunosouzas/signwright.git` and `homepage` `https://github.com/brunosouzas/signwright#readme`. It SHALL export the subpaths `.`, `./react`, `./fonts`, `./motion`, `./scroll`, `./scroll.css`, `./tokens`, `./tokens.css`, `./tokens.json` and `./package.json`.

#### Scenario: Manifest identity
- **WHEN** `package.json` and `package-lock.json` are read
- **THEN** the name is `@brunosouzas/signwright` in both (the lock's root and its `packages[""]` entry), `repository.url` and `homepage` are the values above, `publishConfig.access` is `public`, and the keys of `exports` are exactly those ten

#### Scenario: Subpaths of the installed package
- **WHEN** the packed build is installed into an empty project and each of the ten subpaths of `@brunosouzas/signwright` is resolved
- **THEN** every one resolves to a file inside `node_modules/@brunosouzas/signwright/`

#### Scenario: Old name does not resolve
- **WHEN** that project, holding only `@brunosouzas/signwright` and its dependency, imports `signwright` or `@brunosouzas/design-system`
- **THEN** each import fails with `ERR_MODULE_NOT_FOUND`

## ADDED Requirements

### Requirement: Scroll subpaths
The subpath `./scroll` SHALL export `scrollStories` and load in a project without React, also on a server with no page; `./scroll.css` is its stylesheet, and every variable it reads that starts with `--ds-` is in `tokens.css`, except the `--ds-scroll-ratio` the script sets. The package adds no dependency or peer for them.

#### Scenario: Loaded on a server
- **WHEN** a project with the packed build and no React imports `@brunosouzas/signwright/scroll` in Node
- **THEN** the import succeeds and `scrollStories` is a function

#### Scenario: Variables of the stylesheet
- **WHEN** the installed `scroll.css` and `tokens.css` are read
- **THEN** each `--ds-` variable of the first, `--ds-scroll-ratio` aside, is declared in the second
