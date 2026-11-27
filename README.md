# DriveEase — Car Rental & Fleet Lifecycle Management Platform

**Your Journey. Your Car. Your Ease.**

DriveEase is a full-stack car rental and fleet lifecycle management platform built with React, Spring Cloud Gateway, Netflix Eureka, Spring Boot microservices, JWT authentication, and MySQL.

---

## Architecture

```text
React Frontend (Vite, Port 5173)
      ↓
API Gateway (Spring Cloud Gateway, Port 8080)
      ↓
Eureka Service Discovery (Port 8761)
      ├── User Service (Port 8081)        → MySQL: user_db
      ├── Vehicle Service (Port 8082)     → MySQL: fleet_db
      ├── Booking Service (Port 8083)     → MySQL: rental_db
      └── Maintenance Service (Port 8084) → MySQL: maintenance_db
```

---

## Project Structure

```text
driveease/
├── frontend/                  # React.js + React Router + Axios application
├── backend/
│   ├── eureka-server/         # Service discovery (8761)
│   ├── api-gateway/           # Central routing, CORS, JWT filter (8080)
│   ├── user-service/          # Auth, JWT, profiles, customer admin, notifications (8081)
│   ├── vehicle-service/       # Fleet catalog, categories, search, date-availability (8082)
│   ├── booking-service/       # Concurrency-safe bookings, pricing, pickup/return, stats (8083)
│   └── maintenance-service/   # Service records, maintenance blocking, vehicle lifecycle (8084)
├── database/
│   ├── user_db.sql
│   ├── fleet_db.sql
│   ├── rental_db.sql
│   └── maintenance_db.sql
├── postman/
│   └── DriveEase.postman_collection.json
├── start-driveease.ps1
└── .env.example
```

---

## Setup & Running Locally

### 1. Environment Variables
Copy `.env.example` to `.env` and configure your MySQL credentials and `JWT_SECRET`:
- `DATABASE_URL`
- `DATABASE_USERNAME`
- `DATABASE_PASSWORD`
- `JWT_SECRET`
- `EUREKA_SERVER_URL`
- `GATEWAY_URL`

### 2. MySQL Databases
Ensure MySQL Server 8.0 is running on port `3306` and execute the SQL schemas in `database/`:
```bash
mysql -u root -p < database/user_db.sql
mysql -u root -p < database/fleet_db.sql
mysql -u root -p < database/rental_db.sql
mysql -u root -p < database/maintenance_db.sql
```

### 3. Build Backend Microservices
```bash
cd backend
mvn clean package -DskipTests
```

### 4. Start Services & Frontend
Run the startup script from the `driveease` root directory:
```powershell
.\start-driveease.ps1
```
Or start each service individually (`eureka-server` first, followed by `user-service`, `vehicle-service`, `booking-service`, `maintenance-service`, `api-gateway`, and `frontend`).

---

## Default Admin Account (Demo Data)

- **Admin Email:** `admin@driveease.com`
- **Admin Password:** `Admin@123`

Customers can self-register at `/register`.

---

## Postman Collection

Import `postman/DriveEase.postman_collection.json` into Postman to test all authentication, vehicle, booking, maintenance, notification, and admin endpoints via `http://localhost:8080`.
