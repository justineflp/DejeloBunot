# 🎄 Dejelo Christmas Party Bunot — Secret Santa Draw App

A full-stack Secret Santa name-draw web app for the Dejelo family Christmas party.  
Participants belong to **families**, and the draw guarantees that no one is assigned a family member as their recipient.

---

## 🏗️ Architecture

```
dejeloBunot/
├── backend/          # Spring Boot 3 (Java 17) REST API
├── frontend/         # React 18 + Vite + Tailwind CSS SPA
├── docker-compose.yml
├── .env.example
└── README.md
```

| Layer    | Technology                                           |
|----------|------------------------------------------------------|
| Frontend | React 18, Vite, React Router 6, Axios, Tailwind CSS |
| Backend  | Spring Boot 3.2, Java 17, Spring Data JPA, Lombok    |
| Database | **Supabase** (PostgreSQL) in production, H2 for dev  |
| Infra    | Docker + docker-compose, Nginx (frontend serving)    |

---

## 🚀 Quick Start (Local Dev — H2 in-memory DB)

### Prerequisites
- Java 17+
- Node.js 18+ and pnpm (or npm)
- Maven 3.9+

### Backend (dev profile — uses H2, seed data auto-loaded)

```bash
cd backend
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev
# API available at http://localhost:8080
# H2 console at http://localhost:8080/h2-console (jdbc:h2:mem:dejelobunot)
```

### Frontend

```bash
cd frontend
cp .env.example .env        # or create .env with VITE_API_BASE_URL=http://localhost:8080
pnpm install
pnpm dev
# App at http://localhost:5173
```

---

## 🐳 Docker + Supabase (Production)

### 1. Set up Supabase

1. Go to [supabase.com](https://supabase.com) → New Project.
2. After the project is ready, click **Connect** (or go to **Settings → Database**).
3. Copy the **Connection string** values (Host, Port, DB Name, User, Password).  
   - **IPv4 / Docker tip:** Supabase's direct `db.*.supabase.co` host is IPv6-only on newer projects. If you're on IPv4 or Docker, use the **Session Pooler** host (`aws-0-<region>.pooler.supabase.com`, port `5432`, user `postgres.<project-ref>`). SSL (`sslmode=require`) is enabled automatically.

### 2. Configure environment

```bash
cp .env.example .env
# Edit .env with your Supabase credentials and frontend URL
```

```dotenv
SUPABASE_DB_HOST=aws-0-ap-southeast-1.pooler.supabase.com
SUPABASE_DB_PORT=5432
SUPABASE_DB_NAME=postgres
SUPABASE_DB_USER=postgres.xxxxxxxxxxxxxxxxxxxx
SUPABASE_DB_PASSWORD=your-supabase-db-password
SUPABASE_DB_SSLMODE=require
FRONTEND_URL=http://localhost:3000
VITE_API_BASE_URL=http://localhost:8080
```

> **Note:** The backend uses `spring.jpa.hibernate.ddl-auto=update` in production, so tables are created automatically on first run, and `ProdDataSeeder` seeds the initial `"Dejelo Christmas party bunot"` event if the database is empty.

### 3. Run the whole system

```bash
docker-compose up --build
```

| Service  | URL                      |
|----------|--------------------------|
| Frontend | http://localhost:3000    |
| Backend  | http://localhost:8080    |
| API docs | http://localhost:8080/swagger-ui.html |

To stop:

```bash
docker-compose down
```

---

## 🌱 Seed Data (Dev Profile)

The dev profile auto-loads `src/main/resources/data.sql` with:

| Family     | Members              |
|------------|----------------------|
| Custodio   | bang2, joanne, bitoy |
| Reyes      | ana, ben, carlo      |
| Santos     | diana, edgar         |

- **Event**: "Dejelo Christmas party bunot" — Dec 25, 2026, budget ₱500  
- **Admin PIN**: `admin123`  
- **Participant PINs**: `1234` (all seed participants use this for dev)

---

## 🎁 App Flow

```
1. Admin logs in with PIN
2. Admin adds families & members (each member sets their own 4-digit PIN)
3. Admin triggers the Draw
4. Each participant opens the app, picks their name, enters their PIN
5. The gift box animates open → reveals their Secret Santa recipient
6. Optionally, participants add a wishlist for their Santa to see
```

---

## 🔌 REST API Reference

All endpoints under `/api`. See Swagger UI at `/swagger-ui.html` for full docs.

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/events` | Create a new event |
| `GET` | `/api/events/{id}` | Get event info |
| `POST` | `/api/events/{id}/verify-admin` | Verify admin PIN |
| `GET` | `/api/events/{id}/families` | List families |
| `POST` | `/api/events/{id}/families` | Add a family |
| `PUT` | `/api/events/{id}/families/{fid}` | Rename a family |
| `DELETE` | `/api/events/{id}/families/{fid}` | Delete family + members |
| `GET` | `/api/events/{id}/families/{fid}/participants` | List participants |
| `POST` | `/api/events/{id}/families/{fid}/participants` | Add participant |
| `PUT` | `/api/events/{id}/participants/{pid}` | Update participant |
| `DELETE` | `/api/events/{id}/participants/{pid}` | Delete participant |
| `POST` | `/api/events/{id}/draw` | Run the draw (admin PIN required) |
| `POST` | `/api/events/{id}/reset-draw` | Reset draw (admin PIN required) |
| `POST` | `/api/events/{id}/reveal` | Reveal my recipient (participant PIN) |
| `GET` | `/api/events/{id}/reveal-all` | Reveal all assignments (admin PIN) |
| `PUT` | `/api/events/{id}/participants/{pid}/wishlist` | Update my wishlist |

---

## 🧪 Running Tests

```bash
cd backend
./mvnw test
```

Tests cover:
- `DrawServiceTest` — valid 3-family draw, impossible draw (1 family > 50%), edge cases
- `EventControllerTest` — integration tests: create event → add families/members → draw → reveal

---

## 🗂️ Backend Package Structure

```
com.dejelobunot.secretsanta/
├── config/          # CorsConfig, OpenApiConfig
├── controller/      # REST controllers
├── dto/             # Request/Response DTOs
├── entity/          # JPA entities (Event, Family, Participant, Assignment)
├── exception/       # GlobalExceptionHandler, custom exceptions
├── repository/      # Spring Data JPA repositories
├── service/         # Business logic (DrawService, RevealService, etc.)
└── SecretSantaApplication.java
```

---

## 🔐 Security Notes

- PINs are hashed with **BCrypt** before storage.
- Admin endpoints require the event's admin PIN in the request body — never stored client-side.
- The reveal endpoint returns only the requesting participant's assignment.
- "Reveal All" is a deliberate admin action, collapsed/hidden in the UI by default.

---

## 🌐 Deployment Tips

### Supabase + Cloud hosting
1. Deploy the backend JAR (or Docker image) to Railway, Render, or any VPS.
2. Deploy the frontend to Vercel, Netlify, or Nginx on the same VPS.
3. Set `VITE_API_BASE_URL` at **build time** (it's baked into the JS bundle).
4. Set `FRONTEND_URL` on the backend for CORS.

### Environment variables needed in production

| Variable | Where | Description |
|----------|-------|-------------|
| `SUPABASE_DB_HOST` | Backend | Supabase DB host |
| `SUPABASE_DB_PORT` | Backend | Usually 5432 |
| `SUPABASE_DB_NAME` | Backend | Usually `postgres` |
| `SUPABASE_DB_USER` | Backend | Usually `postgres` |
| `SUPABASE_DB_PASSWORD` | Backend | Supabase DB password |
| `FRONTEND_URL` | Backend | Allowed CORS origin |
| `VITE_API_BASE_URL` | Frontend build | Backend API public URL |

---

## 👨‍💻 Development Notes

- Switch profiles: `-Dspring-boot.run.profiles=dev` (H2) or `prod` (Supabase)
- H2 console (dev only): http://localhost:8080/h2-console — JDBC URL: `jdbc:h2:mem:dejelobunot`
- The draw algorithm uses shuffle-and-backtrack; retries up to 1000 times before returning an error
- If one family has > 50% of all participants, the draw is mathematically impossible and returns HTTP 422

---

*Made with ❤️ and 🎄 for the Dejelo family Christmas party*
