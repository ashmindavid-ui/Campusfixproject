# CampusFix Backend

Simple Express backend for the CampusFix frontend. It uses a local JSON file (`data/db.json`) as storage and seeds it from the same demo data model as the frontend.

## Run

```bash
cd backend
npm install
npm run dev
```

Server: `http://localhost:4000`

## Frontend connection

Set in frontend env:

```env
VITE_API_URL=http://localhost:4000/api
```

Then start frontend as usual.

## Main endpoints

- `POST /api/auth/login` - login, returns `{ token, user, collegeId }`
- `GET /api/auth/me` - current user (Bearer token)
- `GET /api/bootstrap?collegeId=...` - initial app data
- `POST /api/submissions` - create submission
- `POST /api/submissions/:id/messages` - add message/reply
- `POST /api/submissions/:id/accept|reject|request-info|assign|progress|resolve|close` - workflow actions
- `POST /api/notifications/:id/read`, `POST /api/notifications/read-all`, `DELETE /api/notifications/:id`
- `PATCH /api/me`, `POST /api/me/password`

## Notes

- Auth is prototype-style: token is the user id, sent as `Authorization: Bearer <token>`.
- Passwords are stored in plain text in the demo JSON DB (not for production).
- This is designed as a simple backend to make the existing frontend functional; admin CRUD endpoints can be added similarly.
