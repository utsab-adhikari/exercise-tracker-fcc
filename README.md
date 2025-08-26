# Exercise Tracker

A Node.js + Express API built for the freeCodeCamp Back End Development and APIs certification.  
It allows users to track exercises with description, duration, and date.

## Endpoints

- `POST /api/users` → Create a new user
- `GET /api/users` → List all users
- `POST /api/users/:_id/exercises` → Add an exercise
- `GET /api/users/:_id/logs` → Get exercise log (supports `from`, `to`, `limit` query)

### Example Exercise

```json
{
  "username": "fcc_test",
  "_id": "5fb5853f734231456ccb3b05",
  "description": "Jogging",
  "duration": 60,
  "date": "Mon Jan 01 1990"
}
