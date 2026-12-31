# Erra Design System workspace

This repository owns shared visual and interaction standards, not application business logic. Preserve each app's identity and existing behavior. No app-repository changes, remote publishing or dependency additions without the owner's direction.

## Read by task
- **Tokens/theme/geometry:** [DESIGN.md](DESIGN.md), [tokens.json](tokens.json).
- **Navigation or responsiveness:** [docs/navigation.md](docs/navigation.md).
- **Welcome, recovery migration or file-entry changes:** [docs/patterns.md](docs/patterns.md), then [docs/qa-checklist.md](docs/qa-checklist.md); distinguish ordinary entry from exceptional data rescue.
- **Component/interaction/accessibility:** [docs/components.md](docs/components.md), [docs/patterns.md](docs/patterns.md).
- **Adoption, overrides, version changes:** [docs/adoption.md](docs/adoption.md).
- **Verification or app comparison:** [docs/qa-checklist.md](docs/qa-checklist.md), [docs/baseline-validation.md](docs/baseline-validation.md).

- **Repository cleanup or README:** [docs/repository-layout.md](docs/repository-layout.md).

## Finish
1. Edit the smallest authoritative source; regenerate tokens.css with `node scripts/generate-tokens.mjs` when tokens change. Never edit generated CSS independently.
2. Update affected design docs, history and examples; distinguish exact baseline evidence from recommendations.
3. Run `node scripts/check.mjs`. For a visual/interaction change, run both browser suites in [examples/README.md](examples/README.md), open the actual specimen/app and record relevant responsive, theme and keyboard evidence, including what wasn't tested.
4. Report the diff, tests and limitations. No unresolved accessibility, data-safety or misleading UI blocker may be labelled complete.
