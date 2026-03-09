# FarmIntel Desktop + Flask API

FarmIntel is an Electron desktop app with a React frontend and Flask backend API.

## Stack
- Desktop shell: Electron
- Frontend: React + Vite
- Backend: Flask
- Local persistence (offline): JSON store at `backend/data/store.json`

## Run Frontend (Electron + React)
```bash
npm install
npm run dev
```

## Run Flask Backend
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

Backend base URL: `http://127.0.0.1:5000/api`

Optional frontend override:
```bash
set VITE_API_BASE_URL=http://127.0.0.1:5000/api
```

## Default Admin Credentials
Only the admin account is seeded by the system.

- Email: `admin@farmintel.co.ke`
- Password: `FarmIntelAdmin@2026`

Change this password immediately after first login.

## User Roles
The system supports exactly 4 roles:
- `admin`
- `manager`
- `field-officer`
- `analyst`

Registration rules:
- Self-registration is allowed for `manager`, `field-officer`, and `analyst`.
- `admin` is system-seeded by default (credentials above).
- Admin can view users, add users, and delete users from the Admin page.

Session rule:
- Idle users are logged out after 5 minutes of inactivity.

## API Blueprint Map
- Auth: `/api/auth/*`
- Dashboard: `/api/dashboard/*`
- Farm: `/api/farm/*`
- Market: `/api/market/*`
- Recommendations: `/api/recommendations/*`
- AI: `/api/ai/*`
- Weather: `/api/weather/*`
- Reports: `/api/reports/*`
- Kenya advisory: `/api/kenya/*`
- Admin users/activity: `/api/admin/*`
- Schema catalog: `/api/meta/response-schemas`

## Real Pest Model Hook (Optional)
By default, pest detection falls back to regional rules. You can attach a real model service/module.

- HTTP hook: set `PEST_MODEL_HOOK_URL` to a POST endpoint that returns JSON with `diagnosis`, `confidence`, and `recommendation`.
- Python module hook: set `PEST_MODEL_HOOK_MODULE` to an importable module exposing `predict_pest(payload)`.

Payload fields sent to the hook:
- `imageBase64`
- `filename`
- `issue`
- `cropType`
- `fieldName`
- `region`
- `month`

Admin can inspect upload metadata via `GET /api/admin/pest-audits`.

Auth routes:
- `POST /api/auth/login`
- `POST /api/auth/register` (roles allowed: manager, field-officer, analyst)
- `POST /api/auth/logout`
- `GET /api/auth/me`

## User Management Rules
- Admin can add users, delete users, and view user activities.
- Online/offline user status is computed from latest activity timestamps.
- New non-admin users can self-register from the login page or be created by admin.
- Welcome message includes user name and login time.
