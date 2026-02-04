# Activity Auditing & Traceability (Spring Boot + Angular)

A comprehensive **Activity Auditing and Traceability** system that captures who performed key actions, what data was involved, and when it happened across the system. Features searchable audit logs, sensitive data redaction, CSV export, and role-based access control (RBAC).

This project contains a **working backend** (Spring Boot) + **drop-in Angular files** implementing audit logging using **custom annotations + AOP**, searchable audit log APIs, CSV export, and RBAC.

## 🎯 Key Features

- **Automatic Audit Trail**: Capture user actions automatically using custom `@Auditable` annotation
- **Cross-Cutting Concerns**: AOP-based annotation processing at controller/service layer
- **Searchable Logs**: Filter audit logs by user, action, time range
- **Sensitive Data Redaction**: Automatically redact passwords, tokens, and sensitive fields
- **CSV Export**: Export filtered audit records for compliance review
- **Role-Based Access**: Admin and Auditor roles with appropriate permissions
- **Review Dashboard**: Angular-based admin interface for audit log analysis
- **Real-Time Updates**: WebSocket push notifications for new audit events
- **Type-Safe Events**: Strongly-typed audit events using Lombok DTOs

## 🛠️ Technology Stack

### Backend Technologies
- **Java 17+** with Stream API and Collections
- **Functional Interfaces (Lambdas)** for pluggable strategies and filtering
- **Custom Annotations** (`@Auditable`) for cross-cutting audit concerns
- **Aspect-Oriented Programming (AOP)** for automatic audit interception
- **Lombok** for boilerplate-free DTOs and entities
- **Spring IoC & Dependency Injection** for service wiring
- **Spring MVC** REST controllers
- **Spring Boot** for REST API creation and auto-configuration
- **Spring Data JPA** with Specifications for dynamic filtering
- **Spring Security** for authentication and RBAC
- **Spring Messaging** with WebSocket/STOMP for real-time updates
- **H2 Database** for in-memory persistence
- **Jackson** for JSON serialization with redaction

### Frontend Technologies
- **Angular** with TypeScript
- **Angular Data Binding** and Directives
- **Angular Component Interaction** for parent-child communication
- **Angular Services & Dependency Injection** for HTTP client
- **Angular Routing & Navigation** for SPA experience
- **Angular Reactive Forms** for search filters
- **Angular Signals** for reactive state management
- **RX STOMP WebSocket** for real-time audit log updates
- **SCSS/CSS** for styling
- **HttpClient** for REST API integration

### Key Design Patterns
- **Service Provider Interface (SPI)** - Extensible ID extraction
- **Specification Pattern** - Dynamic JPA query building
- **Aspect-Oriented Programming** - Cross-cutting audit logging
- **Repository Pattern** - Data access abstraction
- **Strategy Pattern** - Pluggable redaction and extraction logic

## Backend (Spring Boot)

### Prerequisites
- Java 17+
- Maven 3.9+

### Run
```bash
cd backend
mvn spring-boot:run
```

App: http://localhost:8080

### Demo users (HTTP Basic)
- `admin / admin123` (ROLE_ADMIN) - Full access to all audit logs and export
- `auditor / auditor123` (ROLE_AUDITOR) - Can view and export audit logs
- `user / user123` (ROLE_USER) - Can perform auditable actions

### Key endpoints
- `GET  /api/audit-logs` (ADMIN/AUDITOR) - Search audit logs
  - Query params: `user`, `action`, `from`, `to` (ISO date format)
  - Uses **JPA Specifications** for dynamic filtering with Streams
  - Returns type-safe `AuditLog` entities with Lombok annotations
- `GET  /api/audit-logs/export` (ADMIN/AUDITOR) - CSV export
  - Same filters as search endpoint
  - Uses **Java Streams** to transform and format data
  - Redacts sensitive fields automatically
- Demo auditable actions (requires authentication):
  - `POST   /api/demo/orders` - Create order (triggers audit)
  - `PUT    /api/demo/orders/{id}/status` - Update status (triggers audit)
  - `DELETE /api/demo/orders/{id}` - Delete order (triggers audit)

### Architecture Highlights

#### Custom Annotation Processing
The `@Auditable` annotation drives the audit framework:
```java
@Auditable(action = "CREATE_ORDER", entityType = "Order", entityIdParam = "id")
public OrderDto createOrder(@RequestBody OrderDto dto) { ... }
```

#### AOP Aspect Interception
`AuditAspect` uses **@AfterReturning** advice to:
- Capture method arguments and return values
- Extract entity IDs using **EntityIdExtractor** (SPI-like pattern)
- Apply **RedactionUtil** to mask sensitive fields (passwords, tokens, etc.)
- Use **Lambdas** for field filtering and transformation
- Save audit records with Spring Data JPA

#### Sensitive Data Redaction
Automatically redacts fields matching patterns:
- `password`, `secret`, `token`, `apiKey`, `ssn`, `creditCard`, etc.
- Uses **regex patterns** and **functional filters** (Streams/Lambdas)
- Applies to both request payloads and response data

#### Dynamic Query Building
Uses **Spring Data JPA Specifications** with:
- **Stream API** for composing predicates
- **Functional interfaces** for query strategies
- Type-safe criteria building with Lombok entities

H2 console: http://localhost:8080/h2-console (JDBC URL is in `application.yml`)

## Frontend (Angular)

### Setup
1. Install required dependencies:
   ```bash
   npm install @stomp/rx-stomp sockjs-client
   npm install --save-dev @types/sockjs-client
   ```

2. Copy `frontend-dropin/src/app/audit` into your Angular app's `src/app/` directory

3. Import required modules in your app module:
   ```typescript
   import { ReactiveFormsModule } from '@angular/forms';
   import { AuditLogComponent } from './audit/audit-log.component';
   
   @NgModule({
     declarations: [AuditLogComponent],
     imports: [
       CommonModule,
       ReactiveFormsModule,
       // ... other imports
     ]
   })
   ```

4. Add route in `app-routing.module.ts`:
   ```typescript
   { path: 'admin/audit-logs', component: AuditLogComponent }
   ```

### Features
- **Angular Services & DI**: `AuditLogService` injected via constructor
- **Angular Signals**: Reactive state management for logs, loading, and error states
- **Reactive Forms**: `FormGroup` and `FormControl` for type-safe filter inputs
- **Angular Directives**: `*ngFor`, `*ngIf` for conditional rendering
- **Component Interaction**: Service-based data flow from API to component
- **RX STOMP WebSocket**: Real-time audit log updates via STOMP protocol
- **HttpClient**: REST API calls with query parameters
- **TypeScript Interfaces**: Type-safe `AuditLog` model
- **SCSS Styling**: Component-scoped styles for clean UI
- **CSV Download**: Browser-based file download from Blob response

### Angular Component Architecture
```
AuditLogComponent
├── Template Binding (audit-log.component.html)
│   ├── Reactive form with formControlName bindings
│   ├── Search filters (user, action, date range)
│   ├── Results table with *ngFor and signals
│   └── Export button
├── Component Logic (audit-log.component.ts)
│   ├── Angular Signals (logs, loading, error)
│   ├── Reactive FormGroup for filters
│   ├── RX STOMP WebSocket client for real-time updates
│   ├── Search/Clear/Export methods
│   └── Error handling
└── Service Integration (audit-log.service.ts)
    ├── HTTP GET for search
    └── HTTP GET for CSV export
```

### CORS & Proxy Configuration
If Angular runs on port 4200 and backend on 8080, configure a proxy or enable CORS.

**Proxy example** (`proxy.conf.json`):
```json
{
  "/api": {
    "target": "http://localhost:8080",
    "secure": false
  },
  "/ws-audit": {
    "target": "http://localhost:8080",
    "secure": false,
    "ws": true
  }
}
```

Run with: `ng serve --proxy-config proxy.conf.json`

## 📚 Use Cases Covered

### UC-001: Automatic Audit Capture
- User performs business operation (e.g., creates order)
- `@Auditable` annotation triggers AOP aspect
- System captures: username, action, timestamp, entity details, IP address
- Sensitive data automatically redacted
- Audit record saved to database

### UC-002: Audit Log Search & Review
- Admin/Auditor logs in to Angular dashboard
- Filters logs by user, action, time range using reactive forms
- Service calls REST API with query parameters
- Results displayed with Angular data binding
- Type-safe models ensure data integrity

### UC-003: Compliance Export
- Authorized user initiates CSV export
- Filtered data streams from database using Java Streams
- Sensitive fields redacted in export
- Browser downloads CSV file
- Complete audit trail for compliance review

### UC-004: Real-Time Audit Monitoring
- User opens audit dashboard in Angular
- WebSocket connection established to backend
- New audit events broadcast via STOMP `/topic/audit-logs`
- Angular Signals automatically update UI
- Real-time visibility into system activity without refresh

## 🔒 Security Features

- **Role-Based Access Control**: Spring Security with ADMIN, AUDITOR, USER roles
- **HTTP Basic Authentication**: Pre-configured demo users
- **Sensitive Data Redaction**: Automatic masking of passwords, tokens, SSN, credit cards
- **IP & User Agent Tracking**: Capture client information for forensics
- **Type-Safe Operations**: Lombok + TypeScript prevent data leaks

## 🎓 Learning Objectives & Tech Coverage

This project demonstrates:
- ✅ **Java Stream API** for data transformations and filtering (CSV export, Specification composition)
- ✅ **Functional Interfaces (Lambdas)** for pluggable audit strategies and query predicates
- ✅ **Custom Annotations** for declarative audit logging
- ✅ **AOP** for cross-cutting concerns without code duplication
- ✅ **Lombok** for clean, boilerplate-free entities/DTOs
- ✅ **Spring IoC & DI** for loose coupling and testability
- ✅ **Spring MVC** REST controllers with proper HTTP semantics
- ✅ **Spring Boot** auto-configuration and embedded server
- ✅ **Spring Data JPA** with Specifications for dynamic queries
- ✅ **Spring Messaging** with WebSocket/STOMP for real-time push
- ✅ **Service Provider Interface (SPI)** for extensible ID extraction
- ✅ **Spring Security** for authentication and authorization
- ✅ **Angular Signals** for reactive state management
- ✅ **Angular Reactive Forms** for type-safe form handling
- ✅ **Angular Data Binding** with form controls
- ✅ **Angular Services & DI** for reusable business logic
- ✅ **Angular Routing** for SPA navigation
- ✅ **RX STOMP WebSocket** for real-time bidirectional communication
- ✅ **TypeScript** for type-safe frontend development
- ✅ **SCSS/CSS** for component styling

## 📂 Project Structure

```
backend/
├── auditing/          # Core audit framework (Annotation, Aspect, Repository)
├── api/              # REST controllers for audit log access
├── config/           # Spring Security and application configuration
└── demo/             # Sample implementation (Order CRUD with auditing)

frontend-dropin/
└── audit/            # Angular component, service, models for audit UI
```

## 🚀 Quick Start

1. **Start Backend**:
   ```bash
   cd backend
   mvn spring-boot:run
   ```
   
2. **Test API** (use Postman or curl with Basic Auth):
   ```bash
   # Create an order (as user/user123)
   curl -u user:user123 -X POST http://localhost:8080/api/demo/orders \
     -H "Content-Type: application/json" \
     -d '{"customerName":"Alice","amount":250.00}'
   
   # View audit logs (as admin/admin123)
   curl -u admin:admin123 http://localhost:8080/api/audit-logs
   ```

3. **Integrate Angular**:
   - Copy `frontend-dropin/src/app/audit` to your Angular project
   - Add routing configuration
   - Configure proxy or CORS
   - Navigate to `/admin/audit-logs`

## 📖 Additional Resources

- See [KEY_USE_CASES.md](KEY_USE_CASES.md) for detailed use case scenarios
- See [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md) for comprehensive architecture documentation

---

