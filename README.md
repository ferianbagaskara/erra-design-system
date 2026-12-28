# Erra Design System

**v1.0.0** · A shared visual and interaction standard for Ferian's personal apps.

Finerra, Gimerra and Filmerra should feel like members of one family without becoming the same product. Erra defines the reusable shell, typography, geometry, colors, components, navigation and quality gates. Each app retains its own logo, accent, data, language, terminology and workflows.

## Start here

| File | Purpose |
|---|---|
| [DESIGN.md](DESIGN.md) | The normative design and interaction contract |
| [tokens.json](tokens.json) | Canonical machine-readable token values |
| [tokens.css](tokens.css) | Generated, framework-independent CSS custom properties |
| [Components](docs/components.md) | Reusable component patterns, states and accessibility |
| [Navigation](docs/navigation.md) | Centered pill, overflow, sidebar and mobile dock decisions |
| [Adoption and versioning](docs/adoption.md) | How to adopt in a new or existing app, map tokens and record exceptions |
| [QA checklist](docs/qa-checklist.md) | Measurable release acceptance criteria |
| [Baseline validation](docs/baseline-validation.md) | Pinned reference app audit and known divergences |
| [Component specimen](examples/index.html) | Local interactive reference for both themes, accents and adaptive navigation |
| [AGENTS.md](AGENTS.md) | Essential instructions for coding agents working on this standard |
| [CHANGELOG.md](CHANGELOG.md) | Version history |

## Use it in an app

1. Pick and pin a reviewed Erra revision. Copy the generated `tokens.css` into the app; use the app's own build to bundle it locally.
2. Apply `data-theme="light"` or `data-theme="dark"` and the app's `data-brand` (finerra, gimerra or filmerra) on the root. A new app chooses a unique accent and accessible ink token.
3. Map existing CSS variables/components to Erra tokens. [Adopt incrementally](docs/adoption.md), preserve the product's data and functional behavior, and record justified differences.
4. Run the [QA checklist](docs/qa-checklist.md) on the actual app. Do not mistake a token match for a tested interface.

This repository is a **design contract and reference**, not a shared runtime dependency, app template, npm package or new backend. It does not make existing applications conform automatically.

## Validate

Requires Node.js 22 or later. No npm installation or build service is needed.

```sh
node scripts/check.mjs
```

After deliberately changing canonical tokens:

```sh
node scripts/generate-tokens.mjs
node scripts/check.mjs
```

Checks run in CI on pull requests and pushes to main. Open `examples/index.html` in a local browser for the interactive specimen. See [example notes](examples/README.md) for the optional reproducible Chromium runner and [QA checklist](docs/qa-checklist.md) for actual app acceptance.

The reference specimen uses synthetic content only and stores nothing. No external resources, analytics or accounts.
