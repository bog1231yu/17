# Express Auth Blog

Simple Express + Mongoose project demonstrating registration, login, JWT auth, user and blog models, Joi validation, and ownership rules.

Getting started

1. Copy `.env.example` to `.env` and set `MONGO_URI` and `JWT_SECRET`.
2. Install dependencies:

```powershell
npm install
```

3. Start the server (development):

```powershell
npm run dev
```

API Endpoints (summary)

- POST /api/auth/register { fullName, email, password, birthDate }
- POST /api/auth/login { email, password }
- GET /api/blogs - get all blogs (protected)
- GET /api/blogs/:id - get single blog (protected)
- POST /api/blogs - create blog (protected)
- PUT /api/blogs/:id - update blog (owner only)
- DELETE /api/blogs/:id - delete blog (owner only)
- DELETE /api/users/me - delete current user (protected) — this deletes their blogs as well

Use Authorization: Bearer <token> for protected routes. Token is returned on login/register.
