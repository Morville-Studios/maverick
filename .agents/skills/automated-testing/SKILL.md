---
name: automated-testing
description: Create or execute unit, regression, integration and browser checks.
---

# Automated Testing

## Procedure

Read docs/rules/QA.md and package.json. Use existing Node test runner and test compilation. Prefer observable behavior, controlled time and local fixtures. Reproduce defects with a failing test where practical; run npm test, typecheck and build. Use npm run test:coverage for coverage diagnostics, not as sole proof. Record skips and actual results.

## Definition of done

Regression evidence, exact commands/results and limitations.

Follow root AGENTS.md and docs/engineering/WORKFLOW.md. If required tooling is unavailable, report the blocker rather than claiming validation.
