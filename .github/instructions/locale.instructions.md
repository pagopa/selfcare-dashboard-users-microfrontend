---
applyTo: "src/locale/**"
---

- Every new key must exist in `it.ts`, `en.ts`, `fr.ts`, `sl.ts`, and `de.ts`.
  Use Italian as the reference and keep the same key structure and ordering.
- Preserve interpolation placeholders such as `{{partyPec}}` and `<Trans>`
  markup in each language; localize conjunctions and surrounding copy rather
  than joining translated sentences with hardcoded Italian.
- `src/locale/index.ts` configures the standalone i18n instance through
  common-frontend. `src/locale/locale-utils.ts` merges this microfrontend's
  resources into the host instance through `RemotePage`. Keep both paths working.
- Resources use the shared `translation` namespace. Reuse the established
  feature key groups and do not replace the host's i18n instance.
- Unit-test setup installs Italian translations from `it.ts`; update affected
  text assertions when changing Italian copy.
