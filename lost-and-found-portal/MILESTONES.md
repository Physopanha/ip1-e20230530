# Milestones

## M1 Frontend prototype

**Explain: What state lives in the store and what stays inside a component? Why?**
Shared application state that multiple views or components need to read or keep in sync lives in Pinia stores (`auth` and `claims`). For example, the logged-in user and role live in the auth store so the navbar, route guards, profile view, and ownership checks can all access them, while the claims list and loading/error states live in the claims store so list views, detail views, and status updates stay consistent.

Local UI and form state stays inside the component using `ref()` or `reactive()`. For example, search queries, category/location filters, pagination page numbers, inline edit toggles, and form inputs in `ReportItem.vue` or `Profile.vue` stay local because they only affect that specific view or don't need to be shared until submitted.