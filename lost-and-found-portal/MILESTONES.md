# Milestones

## M1 Frontend prototype

**Explain: What state lives in the store and what stays inside a component? Why?**
Shared application state that multiple views or components need to read or keep in sync lives in Pinia stores (`auth` and `claims`). For example, the logged-in user and role live in the auth store so the navbar, route guards, profile view, and ownership checks can all access them, while the claims list and loading/error states live in the claims store so list views, detail views, and status updates stay consistent.

Local UI and form state stays inside the component using `ref()` or `reactive()`. For example, search queries, category/location filters, pagination page numbers, inline edit toggles, and form inputs in `ReportItem.vue` or `Profile.vue` stay local because they only affect that specific view or don't need to be shared until submitted.

## M2 Backend API

**Explain: Why did you choose this relation (1-N or N-N) between two of your entities?**
I chose a **one-to-many (1-N)** relation between `User` and `Ticket` (and between `Category` and `Ticket`), and a **many-to-many (N-N)** relation between `Ticket` and `Tag` using an explicit `TicketTag` join table.

- **1-N (`User` → `Ticket` via `requesterId`):** Each lost/found claim belongs to exactly one student or staff requester, while a single user can submit multiple claims over time. Storing `requesterId` as a foreign key on `Ticket` keeps ownership checks simple and enforces that every claim has a valid owner.
- **N-N (`Ticket` ↔ `Tag` via `TicketTag`):** A single lost item can have multiple descriptive tags (such as "Urgent" and "Building A"), and the same tag can apply to many different items. Using an explicit `TicketTag` join table avoids duplicating tag names and ensures that deleting a ticket or a tag cleanly removes only the association without losing the other entity.