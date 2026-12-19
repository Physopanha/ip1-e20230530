# Entity-Relationship Diagram (ERD)

```mermaid
erDiagram
    USER ||--o{ TICKET : "submits (1-N)"
    USER ||--o{ ACTIVITY_LOG : "performs (1-N)"
    CATEGORY ||--o{ TICKET : "classifies (1-N)"
    TICKET ||--o{ TICKET_TAG : "has (1-N)"
    TAG ||--o{ TICKET_TAG : "applied to (1-N)"

    USER {
        int id PK
        string studentId UK
        string fullName
        string email UK
        string telephone "nullable"
        string passwordHash
        enum role "REQUESTER | AGENT | ADMIN"
        datetime createdAt
    }

    CATEGORY {
        int id PK
        string name UK
        boolean isActive
    }

    TICKET {
        int id PK
        string title
        string description
        enum status "LOST | FOUND | CLAIMED"
        string lastSeen "nullable"
        string imageUrl "nullable"
        boolean isClosed
        int requesterId FK
        int categoryId FK
        datetime createdAt
    }

    TAG {
        int id PK
        string name UK
        boolean isActive
    }

    TICKET_TAG {
        int ticketId PK, FK
        int tagId PK, FK
    }

    ACTIVITY_LOG {
        int id PK
        string action
        string entityType
        int entityId "plain value, no FK"
        string oldValue "nullable"
        string newValue "nullable"
        int userId FK
        datetime createdAt
    }
```
    