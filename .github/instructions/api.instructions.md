---
applyTo: "src/api/**,src/services/**,src/hooks/**,src/pages/**,src/model/**,src/microcomponents/mock_dashboard/data/**,openApi/**"
---

- Never edit `src/api/generated/` directly. Change `openApi/*-api-docs.json` or
  the generation scripts, then run `yarn generate:api-b4f-dashboard` or
  `yarn generate:api-onboarding`. These scripts also update the Swagger
  intermediates and apply repository-specific fixes.
- Call the backend through `src/api/DashboardApiClient.ts` or
  `src/api/OnboardingApiClient.ts`. Reuse bearer authentication,
  `extractResponse`, and expired-session handling.
- Components and hooks call `src/services/*`, never API clients directly.
  Keep the dependency direction UI/hooks -> services -> API wrappers ->
  generated clients.
- Services own API/mock selection and response-to-domain transformations.
  Add matching implementations in `src/services/__mocks__/`, with compatible
  signatures and return types. Keep API mocks used by tests in sync with client
  methods.
- Reuse existing string-valued `VITE_API_MOCK_*` switches in
  `.env.development.local`: users and document status use
  `VITE_API_MOCK_PARTY_USERS=true`; groups use `VITE_API_MOCK_PARTY_GROUPS=true`.
  Do not put mock selection in API clients or UI components.
- Manual scenarios need matching service mock data and fixtures in
  `src/microcomponents/mock_dashboard/data/`. Include product configuration,
  institution onboarding status, and `userProductActions` so the mock dashboard
  activates the product and installs the required permissions.
- Update resource-to-model converters alongside model changes; adding a type
  field alone does not populate it.
- Handle UI failures with `useErrorDispatcher`/`addError`; use `blocking: false`
  when the failure must not prevent use of the page. Ignore stale responses
  and errors after unmounting or switching institutions.
- Keep fetch dependencies stable across rerenders and unrelated UI changes.
  Batch requests when supported by the endpoint.
- Test service delegation and mock selection in `src/services/__tests__/`, and
  UI success/error behavior including non-blocking dispatch and stale requests.
  Run `yarn build` after changing specifications or generation.
