# ITC Lost & Found Portal — API Contract

Base URL: `http://localhost:3000/api`

## Error Format
All `4xx`/`5xx` responses return consistent JSON:
```json
{
  "statusCode": 400,
  "message": ["title must be a string"],
  "error": "Bad Request"
}
```

---

## Users
| Method   | Endpoint     | Description                               | Status Codes    |
| :------- | :----------- | :---------------------------------------- | :-------------- |
| `GET`    | `/users`     | List all users (excludes `passwordHash`)  | `200`           |
| `GET`    | `/users/:id` | Get a single user by ID                   | `200`, `404`    |
| `POST`   | `/users`     | Create a new user                         | `201`, `400`, `409` |
| `PATCH`  | `/users/:id` | Update user profile/role                  | `200`, `400`, `404` |
| `DELETE` | `/users/:id` | Delete a user                             | `204`, `404`    |

## Categories
| Method   | Endpoint          | Description                                      | Status Codes        |
| :------- | :---------------- | :----------------------------------------------- | :------------------ |
| `GET`    | `/categories`     | List all categories (`?active=true` optional)    | `200`               |
| `GET`    | `/categories/:id` | Get a category by ID                             | `200`, `404`        |
| `POST`   | `/categories`     | Create a category                                | `201`, `400`, `409` |
| `PATCH`  | `/categories/:id` | Update category name or `isActive`               | `200`, `400`, `404` |
| `DELETE` | `/categories/:id` | Delete a category                                | `204`, `404`        |

## Tickets
| Method   | Endpoint       | Description                                                          | Status Codes        |
| :------- | :------------- | :------------------------------------------------------------------- | :------------------ |
| `GET`    | `/tickets`     | List tickets (`?status=LOST&categoryId=1&search=earbuds`)            | `200`               |
| `GET`    | `/tickets/:id` | Get ticket details (includes `user`, `category`, `comments`)         | `200`, `404`        |
| `POST`   | `/tickets`     | Create a new lost/found ticket                                       | `201`, `400`        |
| `PATCH`  | `/tickets/:id` | Update ticket details or status                                      | `200`, `400`, `404` |
| `DELETE` | `/tickets/:id` | Delete a ticket                                                      | `204`, `404`        |

## Comments
| Method   | Endpoint                       | Description                                                      | Status Codes        |
| :------- | :----------------------------- | :--------------------------------------------------------------- | :------------------ |
| `GET`    | `/tickets/:ticketId/comments`  | List comments for a ticket (`?includeInternal=true` optional)    | `200`, `404`        |
| `POST`   | `/tickets/:ticketId/comments`  | Add a comment or internal note to a ticket                       | `201`, `400`, `404` |
| `DELETE` | `/comments/:id`                | Delete a comment                                                 | `204`, `404`        |