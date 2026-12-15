# Delta for npm-package

## MODIFIED Requirements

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
