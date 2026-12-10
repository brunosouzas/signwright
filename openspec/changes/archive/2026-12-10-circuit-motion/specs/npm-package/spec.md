## MODIFIED Requirements

### Requirement: Package identity
The package SHALL be named `@brunosouzas/signwright`, with `publishConfig.access` `public`, `repository.url` `git+https://github.com/brunosouzas/signwright.git` and `homepage` `https://github.com/brunosouzas/signwright#readme`. It SHALL export the subpaths `.`, `./react`, `./fonts`, `./motion`, `./tokens`, `./tokens.css`, `./tokens.json` and `./package.json`.

#### Scenario: Manifest identity
- **WHEN** `package.json` and `package-lock.json` are read
- **THEN** the name is `@brunosouzas/signwright` in both (the lock's root and its `packages[""]` entry), `repository.url` and `homepage` are the values above, `publishConfig.access` is `public`, and the keys of `exports` are exactly those eight

#### Scenario: Subpaths of the installed package
- **WHEN** the packed build is installed into an empty project and each of the eight subpaths of `@brunosouzas/signwright` is resolved
- **THEN** every one resolves to a file inside `node_modules/@brunosouzas/signwright/`

#### Scenario: Old name does not resolve
- **WHEN** that project, holding only `@brunosouzas/signwright` and its dependency, imports `signwright` or `@brunosouzas/design-system`
- **THEN** each import fails with `ERR_MODULE_NOT_FOUND`

## ADDED Requirements

### Requirement: Motion subpath with React only
The subpath `./motion` SHALL export the circuit board module (`src/brand/circuit/`) and work in a project that has React and no Remotion; the package adds no dependency or peer for it.

#### Scenario: Board drawn from the installed package
- **WHEN** a project with the packed build and React, and without `remotion`, imports `Trace` and `STROKE` from `@brunosouzas/signwright/motion` and renders a `flow` trace at progress 1 to static markup
- **THEN** the import succeeds, `STROKE.flow` is 4.5 and the markup has a path with `stroke-width="4.5"`

#### Scenario: No new dependency
- **WHEN** `package.json` is read
- **THEN** `dependencies` is still only `harfbuzzjs` and `peerDependencies` is still only `react`, optional
