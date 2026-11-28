---
name: security-audit
description: Review input trust boundaries, dependencies, asset URLs, secrets and unsafe browser behavior.
---

# Security Audit

## Procedure

Trace untrusted inputs and external asset handling. Check unsafe DOM injection, URL handling, prototype pollution and credential exposure where relevant. Inspect lockfile and run approved dependency audit when network allowed. Separate verified findings from scanner noise. Do not upload code or secrets to external scanners without approval.

## Definition of done

Evidence, severity, remediation and unresolved risks.

Follow root AGENTS.md and docs/engineering/WORKFLOW.md. If required tooling is unavailable, report the blocker rather than claiming validation.
