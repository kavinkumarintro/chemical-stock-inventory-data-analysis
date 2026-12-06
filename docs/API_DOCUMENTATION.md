# API Documentation (Summary)

Base URL: `http://localhost:5000/api`

## Auth
- `POST /auth/login` { username, password, role }
- `POST /auth/refresh` { refresh }
- `POST /auth/logout` (Bearer) { refresh }
- `GET /auth/profile`
- `PATCH /auth/profile`
- `POST /auth/change-password`

## Users (Admin)
- `GET /users`
- `POST /users`
- `GET /users/:id`
- `PATCH /users/:id`
- `DELETE /users/:id`
- `POST /users/:id/toggle-active`

## Items
- `GET /items` (filters: type, category, status, search, include_archived)
- `POST /items`
- `GET /items/units`
- `GET /items/:id`
- `PATCH /items/:id` (admin)
- `DELETE /items/:id` (admin, archive)
- `POST /items/:id/restore` (admin)
- `GET /items/:id/ledger`

## Purchases
- `GET /purchases`
- `POST /purchases`
- `GET /purchases/:id`
- `PATCH /purchases/:id`
- `DELETE /purchases/:id` (admin)

## Usage
- `GET /usage`
- `POST /usage`
- `GET /usage/:id`
- `PATCH /usage/:id`
- `DELETE /usage/:id` (admin)

## Stock / Dashboard
- `GET /stock`
- `GET /stock/alerts`
- `GET /dashboard?type=&from=&to=`

## Rates (Admin)
- `GET /rates`
- `GET /rates/history`
- `GET /rates/openings`
- `PATCH /rates/openings/:id`
- `DELETE /rates/openings/:id`
- `GET /rates/:itemId`
- `POST /rates/apply`
- `POST /rates/override`
- `DELETE /rates/override/:itemId`
- `DELETE /rates/history/:itemId`

## Reports
- `GET /reports/stock?type=&from=&to=&search=`
- `GET /reports/stock/export?...&format=csv|xlsx|docx|pdf`

## Notifications (Admin)
- `GET /notifications`
- `GET /notifications/:id`
- `POST /notifications/:id/read`
- `POST /notifications/read-all`

## Activity (Admin)
- `GET /activity`

## Health
- `GET /health`
