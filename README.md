# Activity Auditing & Traceability (Spring Boot + Angular) - Starter Zip

This zip contains a **working backend** (Spring Boot) + **drop-in Angular files**
to implement "Activity Auditing and Traceability" using **custom annotations + AOP**,
searchable audit log APIs, CSV export, and RBAC.

## Backend (Spring Boot)
### Prereqs
- Java 17+
- Maven 3.9+

### Run
```bash
cd backend
mvn spring-boot:run
```

App: http://localhost:8080

### Demo users (HTTP Basic)
- admin / admin123  (ROLE_ADMIN)
- auditor / auditor123 (ROLE_AUDITOR)
- user / user123 (ROLE_USER)

### Key endpoints
- `GET  /api/audit-logs` (ADMIN/AUDITOR) filters: `user`, `action`, `from`, `to` (ISO date)
- `GET  /api/audit-logs/export` (ADMIN/AUDITOR) CSV export with same filters
- Demo auditable actions:
  - `POST   /api/demo/orders`
  - `PUT    /api/demo/orders/{id}/status`
  - `DELETE /api/demo/orders/{id}`

H2 console: http://localhost:8080/h2-console (JDBC URL is in `application.yml`)

## Frontend (Angular)
Copy `frontend-dropin/src/app/audit` into your Angular app.

Add route in `app-routing.module.ts`:
```ts
{ path: 'admin/audit-logs', component: AuditLogComponent }
```

This drop-in uses plain HTML (no Angular Material dependency).

If Angular runs on 4200 and backend on 8080, use a proxy or enable CORS.

Good luck ✅
