# Lost Link — Campus Lost & Found (MERN)

Students can report lost items, post found items, search/filter them, edit or delete their own posts, and mark them as resolved.

## Stack
MongoDB + Express + React (Vite) + Node. Auth with JWT, image upload with Multer.

## Run locally
Requires Node 18+ and a running MongoDB (local or Atlas).

```bash
# 1. API
cd server
cp .env.example .env     # edit MONGO_URI / JWT_SECRET if needed
npm install
npm run dev              # http://localhost:5000

# 2. Client (new terminal)
cd client
npm install
npm run dev              # http://localhost:5173
```

## CRUD map
| Operation | Endpoint | Access |
|---|---|---|
| Create | `POST /api/items` (multipart, optional `image`) | logged in |
| Read all | `GET /api/items?type=lost&category=&status=&q=` | public |
| Read one | `GET /api/items/:id` | public |
| Update | `PUT /api/items/:id` (also used to mark resolved) | owner |
| Delete | `DELETE /api/items/:id` | owner |
| Auth | `POST /api/auth/register`, `POST /api/auth/login` | public |
| Mine | `GET /api/items/mine/list` | logged in |
