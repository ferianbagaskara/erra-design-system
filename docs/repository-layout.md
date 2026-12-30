# Repository layout and documentation

Keep code easy to find without making three different products share an artificial architecture. Existing domain seams and working public paths take precedence over identical directory trees.

## Application convention

```text
README.md                 purpose, use, data ownership, development entry points
AGENTS.md                 short task-based pointers and safety rules
CHANGELOG.md              user-visible changes and unreleased work
package*.json, configs    framework/tooling entry points stay at root
src/                      application code, preserving domain modules
public/                   deployed URL-stable assets only
scripts/checks/           static/offline verification
scripts/browser/          browser suites and nearby shared test harnesses
scripts/bench/            optional benchmarks/diagnostics
tests/fixtures/           synthetic fixtures
docs/                     product, design, CI, recovery, release and evidence
.github/workflows/        CI and publication workflows
.agents/skills/           focused project guidance
```

Tests may stay co-located with `src` modules where that is the existing convention. Do not move them solely to resemble another app. PRD/DESIGN may live at root or in `docs/`; preserve the established app location and its tooling references. Do not add duplicate stubs or move them solely for symmetry. Keep npm script names stable even when their implementation moves. Retain migration fixtures and historical compatibility examples: old does not mean unused.

For every move: find all source/script/config/document references, update paths, verify relative fixture and production-base URLs, run the complete existing gate, and inspect `git diff --summary`. Delete only proven obsolete or duplicate tracked artifacts. Ignore local screenshots, traces, temporary reports and generated build output instead of committing them. Never reorganize personal JSON files, recovery stores or browser storage as repository cleanup.

## README structure

1. App name, clear one-sentence purpose and verified live link.
2. What users can do, using actual product features.
3. Start: supported browser, create/open JSON, demo if available.
4. Data ownership, verified-save/recovery distinction, backup and cross-device limitations.
5. Product-specific concepts (finance, game library, viewing progress, optional AI).
6. Development and verification commands that actually exist.
7. Links to canonical docs, release state and actual licensing status.

Do not claim a stable release, universal browser support, guaranteed data safety, automatic sync, permission to reuse unlicensed code, or tests that were not run. Repository descriptions should be one short factual sentence; updating GitHub metadata is separate from editing README.

## This design repository

This reference is deliberately smaller: root design/agent/changelog/token entry points; `docs/` for contracts; `examples/` for locally runnable specimens; `scripts/` for generation and validation; `tests/fixtures/` for deterministic expectations. There is no application `src`, backend or package to fabricate. New hierarchy should earn its extra navigation cost.
