# ITC Student Lost and Found Portal

## Problem
When students lose items on campus, they usually end up at the Student Association (SA), but students have no way to check whether their belongings are still lost or have been found. To protect students' belongings, this system restricts access solely to active ITC students logging in with their official Student ID (e.g., `e20230530`) rather than public self-registration.

## Users and roles
- **Requester (Student):** Logs in with their institutional Student ID and password (no public self-registration). Submits lost/found claims with an optional image (up to 2 MB), searches/filters/paginates only their own claims, updates profile contact details, and views direct SA Staff contact info.
- **Agent (SA Staff):** Monitors the global inbox to view all student claims, verifies ownership, creates/edits/renames/deletes item records, opens or closes cases, updates status between `LOST`, `FOUND`, and `CLAIMED`, manages Categories and Tags, and reviews the Activity Log.
- **Admin:** Full administrative privileges, including everything SA Staff can do plus managing user accounts, roles, and auditing the full Activity Log.

## User stories
1. As a Student, I want to log in using my pre-provisioned Student ID and password so that I can securely access the portal without public self-registration.
2. As a Student, I want to submit a lost/found item claim with title, description, category, last seen location, and an optional image (up to 2 MB) so that I can prove ownership.
3. As a Student, I want to list, search, filter (category, last seen location, status), and paginate through only my own claims so that I can track whether my item is `LOST`, `FOUND`, or `CLAIMED`.
4. As a Student, I want to update my profile contact details and view direct SA Staff contact info so that I can coordinate pickup without public comment threads.
5. As an SA Staff / Admin, I want to create, edit, rename, and permanently delete item records so that I can keep campus inventory accurate and remove spam or duplicates.
6. As an SA Staff / Admin, I want to view all claims in the global inbox, open/close cases, and update item status between `LOST`, `FOUND`, and `CLAIMED` so that I can manage recovery workflows.
7. As an SA Staff / Admin, I want to search, filter, and paginate through the global inbox so that I can locate claims efficiently.
8. As an SA Staff / Admin, I want to create, rename, deactivate, and delete Categories and Tags so that held inventory stays organized.
9. As an SA Staff / Admin, I want to read the immutable Activity Log so that every change (create, edit, rename, status update, open/close, delete, login) has a clear chain of custody.
10. As a Reviewer, I want seeded Student, SA Staff, and Admin accounts with sample items and clear README setup steps so that I can evaluate the app easily.

Accepted when:
- Institutional login accepts Student ID and password (hashed with `bcrypt`), returning a JWT Bearer token; public self-registration is disabled.
- Claim creation accepts an optional image file of at most 2 MB and defaults to `LOST` (open).
- Students can only view their own claims; accessing another student's claim or staff/admin routes returns `403`/`404`.
- All list endpoints (global inbox, own claims, activity logs) support pagination (`page`, `pageSize`).
- Every data-changing action writes an append-only entry to the Activity Log that survives permanent ticket deletion.

## MVP scope
Must have: stories 1, 2, 3, 5, 6, 7, 8, 9, 10
Nice to have: story 4

## Entities
| Entity | Main attributes | Relations |
| :--- | :--- | :--- |
| User | studentId (email), fullName, telephone, passwordHash, role | has many Tickets, has many ActivityLogs |
| Ticket | title, description, status (`LOST`/`FOUND`/`CLAIMED`), isClosed, lastSeen, imageUrl | belongs to User (`requesterId`), belongs to Category, has many Tags (via TicketTag) |
| Category | name, isActive | has many Tickets |
| Tag | name, isActive | has many Tickets (via TicketTag) |
| TicketTag | ticketId, tagId | join table between Ticket and Tag |
| ActivityLog | userId, action, entityType, entityId, oldValue, newValue, createdAt | belongs to User (`entityId` stored as plain value so logs survive deletion) |

## Stretch feature
File upload
What it does in this app: Allows students and SA Staff to upload one optional photo (up to 2 MB) upon claim/item creation for proof of ownership or item identification.

## Repository
https://github.com/Physopanha/ip1-e20230530