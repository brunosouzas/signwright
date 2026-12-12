## MODIFIED Requirements

### Requirement: Motion subpath with React only
The subpath `./motion` SHALL export the circuit board module (`src/brand/circuit/`) and work in a project that has React and no Remotion; the package adds no dependency or peer for it.

#### Scenario: Board drawn from the installed package
- **WHEN** a project with the packed build and React, and without `remotion`, imports `Trace`, `Queue` and `STROKE` from `@brunosouzas/signwright/motion` and renders a `flow` trace at progress 1 and a queue with 2 messages to static markup
- **THEN** the import succeeds, `STROKE.flow` is 7, the trace has a path with `stroke-width="7"` and the queue has five cells

#### Scenario: No new dependency
- **WHEN** `package.json` is read
- **THEN** `dependencies` is still only `harfbuzzjs` and `peerDependencies` is still only `react`, optional
