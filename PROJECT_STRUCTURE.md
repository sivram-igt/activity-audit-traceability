# Activity Audit & Traceability - Project Structure

## 📁 Overview
This is a full-stack application for Activity Auditing and Traceability using **Spring Boot (Backend)** and **Angular (Frontend)** with custom annotations, AOP, searchable audit log APIs, CSV export, and RBAC.

---

## 📂 Project Directory Structure

```
activity-audit-traceability/
│
├── backend/                              # Spring Boot Backend Application
│   ├── pom.xml                          # Maven configuration & dependencies
│   └── src/
│       └── main/
│           ├── java/com/hackathon/audit/
│           │   ├── ActivityAuditApplication.java       # Main Spring Boot application entry point
│           │   │
│           │   ├── api/                                # REST API Controllers
│           │   │   └── AuditLogController.java         # Audit log REST endpoints (search, export)
│           │   │
│           │   ├── auditing/                           # Core Auditing Framework
│           │   │   ├── Auditable.java                  # Custom annotation for auditable methods
│           │   │   ├── AuditAspect.java                # AOP aspect intercepting @Auditable methods
│           │   │   ├── AuditLog.java                   # JPA entity for audit log records
│           │   │   ├── AuditLogRepository.java         # Spring Data JPA repository
│           │   │   ├── AuditLogSpecs.java              # JPA Specifications for filtering
│           │   │   ├── EntityIdExtractor.java          # Utility to extract entity IDs
│           │   │   └── RedactionUtil.java              # Utility for sensitive data redaction
│           │   │
│           │   ├── config/                             # Configuration Classes
│           │   │   └── SecurityConfig.java             # Spring Security configuration (RBAC)
│           │   │
│           │   └── demo/                               # Demo/Example Implementation
│           │       ├── DemoOrderController.java        # Sample REST controller with audited methods
│           │       ├── Order.java                      # Sample entity class
│           │       └── OrderDto.java                   # Data transfer object
│           │
│           └── resources/
│               └── application.yml                      # Application configuration (DB, security, etc.)
│
├── frontend-dropin/                      # Angular Frontend Components (Drop-in)
│   └── src/app/audit/
│       ├── audit-log.component.html      # UI template for audit log viewer
│       ├── audit-log.component.scss      # Styles for audit log component
│       ├── audit-log.component.ts        # Component logic (filtering, pagination, export)
│       ├── audit-log.model.ts            # TypeScript model/interface for AuditLog
│       ├── audit-log.service.ts          # Angular service for HTTP API calls
│       └── index.ts                      # Barrel export file
│
└── README.md                             # Project documentation and setup instructions
```

---

## 🏗️ Architecture Overview

### Backend Architecture (Spring Boot)

#### 1. **Core Auditing Framework** (`auditing/`)
- **`@Auditable` Annotation**: Custom annotation to mark methods that should be audited
  - Configurable action name
  - Optional entity ID extraction
  - Sensitive field redaction support
  
- **`AuditAspect`**: Spring AOP Aspect
  - Intercepts all methods annotated with `@Auditable`
  - Captures user, timestamp, action, entity type/ID
  - Handles exceptions and logs them
  - Automatically persists audit records to database
  
- **`AuditLog` Entity**: JPA entity representing audit records
  - Fields: id, timestamp, username, action, entityType, entityId, details, ipAddress
  
- **`AuditLogRepository`**: Spring Data JPA repository with JpaSpecificationExecutor
  - Supports dynamic filtering using Specifications
  
- **`AuditLogSpecs`**: JPA Specifications for complex queries
  - Filter by username, action, date range
  
- **Utility Classes**:
  - `EntityIdExtractor`: Extracts entity IDs from method arguments
  - `RedactionUtil`: Redacts sensitive fields from audit details

#### 2. **REST API** (`api/`)
- **`AuditLogController`**: Exposes audit log APIs
  - `GET /api/audit-logs`: Search audit logs with filters (user, action, from, to)
  - `GET /api/audit-logs/export`: Export filtered audit logs as CSV
  - Role-based access: ADMIN and AUDITOR only

#### 3. **Security Configuration** (`config/`)
- **`SecurityConfig`**: Spring Security setup
  - HTTP Basic Authentication
  - In-memory user store with 3 demo users:
    - `admin/admin123` (ROLE_ADMIN)
    - `auditor/auditor123` (ROLE_AUDITOR)
    - `user/user123` (ROLE_USER)
  - RBAC for audit endpoints

#### 4. **Demo Implementation** (`demo/`)
- **`DemoOrderController`**: Example REST controller
  - Demonstrates how to use `@Auditable` annotation
  - CRUD operations on Order entity
  - Actions: CREATE_ORDER, UPDATE_ORDER_STATUS, DELETE_ORDER

### Frontend Architecture (Angular)

#### Drop-in Components (`frontend-dropin/src/app/audit/`)

- **`audit-log.component.ts`**: Main component
  - Filter controls (username, action, date range)
  - Pagination support
  - CSV export functionality
  - Calls `AuditLogService` for API communication

- **`audit-log.service.ts`**: HTTP service
  - Methods: `getAuditLogs()`, `exportAuditLogs()`
  - Communicates with backend `/api/audit-logs` endpoints

- **`audit-log.model.ts`**: TypeScript interface
  - Defines AuditLog model structure

- **`audit-log.component.html`**: Template
  - Search filters UI
  - Audit log table with sortable columns
  - Export button
  - No external UI library dependencies (plain HTML/CSS)

- **`audit-log.component.scss`**: Styles

---

## 🔧 Technology Stack

### Backend
- **Java 17+**
- **Spring Boot 3.x**
- **Spring Data JPA** (with Specifications)
- **Spring AOP** (AspectJ)
- **Spring Security** (HTTP Basic Auth, RBAC)
- **H2 Database** (in-memory, for development)
- **Maven** (build tool)

### Frontend
- **Angular** (version agnostic, plain TypeScript/HTML)
- **RxJS** (reactive programming)
- **HttpClient** (HTTP communication)
- No external UI libraries (Bootstrap/Material) - plain CSS

---

## 🚀 Getting Started

### Backend Setup

1. **Prerequisites**
   - Java 17 or higher
   - Maven 3.9+

2. **Run the application**
   ```bash
   cd backend
   mvn spring-boot:run
   ```

3. **Access**
   - Application: http://localhost:8080
   - H2 Console: http://localhost:8080/h2-console
     - JDBC URL: `jdbc:h2:mem:auditdb` (check `application.yml`)

4. **Test with demo users**
   ```bash
   # Admin access
   curl -u admin:admin123 http://localhost:8080/api/audit-logs
   
   # Create an order (generates audit log)
   curl -u user:user123 -X POST http://localhost:8080/api/demo/orders \
     -H "Content-Type: application/json" \
     -d '{"customerName":"John Doe","amount":100.0}'
   ```

### Frontend Setup

1. **Copy the drop-in module**
   ```bash
   cp -r frontend-dropin/src/app/audit <your-angular-app>/src/app/
   ```

2. **Add routing** in your `app-routing.module.ts`:
   ```typescript
   import { AuditLogComponent } from './audit/audit-log.component';
   
   const routes: Routes = [
     { path: 'admin/audit-logs', component: AuditLogComponent },
     // ... other routes
   ];
   ```

3. **Configure proxy** (if Angular runs on port 4200)
   Create `proxy.conf.json`:
   ```json
   {
     "/api": {
       "target": "http://localhost:8080",
       "secure": false
     }
   }
   ```
   
   Run with: `ng serve --proxy-config proxy.conf.json`

---

## 📊 Key Features

### ✅ Auditing Features
1. **Declarative Auditing**: Use `@Auditable` annotation on any method
2. **Automatic Capture**: User, timestamp, action, entity details
3. **Flexible Configuration**: Custom action names, entity ID extraction
4. **Sensitive Data Redaction**: Auto-redact fields like passwords, SSN, etc.
5. **Exception Tracking**: Logs failed operations with error details

### ✅ Search & Export
1. **Advanced Filtering**: By username, action, date range
2. **CSV Export**: Download filtered audit logs
3. **Pagination**: Handle large audit datasets
4. **Role-Based Access**: Only ADMIN and AUDITOR can view logs

### ✅ Demo Implementation
- Sample Order CRUD operations
- Pre-configured with auditable actions
- Ready-to-test endpoints

---

## 🔐 Security & RBAC

### Roles
- **ADMIN**: Full access to audit logs (view, export)
- **AUDITOR**: Can view and export audit logs
- **USER**: Can perform audited actions, but cannot view logs

### Demo Credentials
| Username | Password    | Role         |
|----------|-------------|--------------|
| admin    | admin123    | ROLE_ADMIN   |
| auditor  | auditor123  | ROLE_AUDITOR |
| user     | user123     | ROLE_USER    |

---

## 🔍 API Endpoints

### Audit Log API
```
GET  /api/audit-logs
     Query Parameters:
     - user: string (filter by username)
     - action: string (filter by action type)
     - from: ISO date (start date)
     - to: ISO date (end date)
     - page: int (page number, 0-indexed)
     - size: int (page size)
     
     Requires: ROLE_ADMIN or ROLE_AUDITOR

GET  /api/audit-logs/export
     Query Parameters: (same as above)
     Returns: CSV file
     Requires: ROLE_ADMIN or ROLE_AUDITOR
```

### Demo Order API
```
POST   /api/demo/orders
       Body: { "customerName": "string", "amount": number }
       Audited as: CREATE_ORDER

PUT    /api/demo/orders/{id}/status
       Query: status=string
       Audited as: UPDATE_ORDER_STATUS

DELETE /api/demo/orders/{id}
       Audited as: DELETE_ORDER
```

---

## 📝 Usage Example

### Adding Auditing to Your Methods

```java
@RestController
@RequestMapping("/api/products")
public class ProductController {
    
    @PostMapping
    @Auditable(
        action = "CREATE_PRODUCT",
        entityType = "Product",
        extractEntityId = true,
        redactFields = {"supplierEmail", "costPrice"}
    )
    public Product createProduct(@RequestBody ProductDto dto) {
        // Your business logic
        return productService.create(dto);
    }
    
    @DeleteMapping("/{id}")
    @Auditable(action = "DELETE_PRODUCT", entityType = "Product")
    public void deleteProduct(@PathVariable Long id) {
        productService.delete(id);
    }
}
```

The `AuditAspect` will automatically:
- Capture the authenticated username
- Record the timestamp
- Log the action (CREATE_PRODUCT, DELETE_PRODUCT)
- Extract entity ID from return value or parameters
- Redact sensitive fields from the audit details
- Store everything in the database

---

## 🧪 Testing the Audit System

1. **Start the backend**
2. **Perform an audited action**:
   ```bash
   curl -u user:user123 -X POST http://localhost:8080/api/demo/orders \
     -H "Content-Type: application/json" \
     -d '{"customerName":"Jane Smith","amount":250.00}'
   ```

3. **View audit logs** (as admin):
   ```bash
   curl -u admin:admin123 http://localhost:8080/api/audit-logs
   ```

4. **Export logs**:
   ```bash
   curl -u admin:admin123 http://localhost:8080/api/audit-logs/export > audit.csv
   ```

---

## 📦 Database Schema

### AuditLog Table
```sql
CREATE TABLE audit_log (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    timestamp TIMESTAMP NOT NULL,
    username VARCHAR(255),
    action VARCHAR(255),
    entity_type VARCHAR(255),
    entity_id VARCHAR(255),
    details TEXT,
    ip_address VARCHAR(45),
    INDEX idx_username (username),
    INDEX idx_action (action),
    INDEX idx_timestamp (timestamp)
);
```

---

## 🎯 Extension Points

### How to Extend This Framework

1. **Add More Auditable Actions**
   - Annotate your controller methods with `@Auditable`
   - Customize action names and entity types

2. **Custom Audit Fields**
   - Extend `AuditLog` entity with additional fields
   - Modify `AuditAspect` to capture more context (e.g., request headers, session data)

3. **Different Storage Backend**
   - Replace H2 with PostgreSQL/MySQL in `application.yml`
   - Update dependencies in `pom.xml`

4. **Advanced Reporting**
   - Add aggregate endpoints (counts, trends)
   - Integrate with analytics tools

5. **Real-time Notifications**
   - Add WebSocket support
   - Emit audit events to messaging systems (Kafka, RabbitMQ)

6. **Frontend Enhancements**
   - Add charts and visualizations
   - Implement real-time updates
   - Add user activity timeline view

---

## 📚 Key Classes Reference

### Backend

| Class | Purpose |
|-------|---------|
| `ActivityAuditApplication` | Main Spring Boot application |
| `@Auditable` | Annotation to mark auditable methods |
| `AuditAspect` | AOP aspect that intercepts and logs audited methods |
| `AuditLog` | JPA entity for audit records |
| `AuditLogRepository` | Data access layer |
| `AuditLogSpecs` | Query specifications for filtering |
| `AuditLogController` | REST API for audit logs |
| `SecurityConfig` | Spring Security configuration |

### Frontend

| File | Purpose |
|------|---------|
| `audit-log.component.ts` | Main Angular component for audit log UI |
| `audit-log.service.ts` | HTTP service for API calls |
| `audit-log.model.ts` | TypeScript interface definitions |

---

## 🐛 Troubleshooting

### Common Issues

1. **Port already in use**
   - Change port in `application.yml`: `server.port: 8081`

2. **Authentication fails**
   - Verify credentials match `SecurityConfig`
   - Check HTTP Basic Auth header format

3. **No audit logs appearing**
   - Verify method is annotated with `@Auditable`
   - Check AOP is enabled (should be auto-configured)
   - Verify user is authenticated

4. **CORS issues with Angular**
   - Use proxy configuration
   - Or enable CORS in `SecurityConfig`

---

## 📄 License

This is a hackathon starter project. Use freely for learning and development.

---

## 🤝 Contributing

This is a starter template. Feel free to:
- Add more features
- Improve error handling
- Add unit tests
- Enhance documentation

---

## 📞 Support

For issues or questions, refer to the Spring Boot and Angular official documentation:
- [Spring Boot Docs](https://spring.io/projects/spring-boot)
- [Spring AOP](https://docs.spring.io/spring-framework/docs/current/reference/html/core.html#aop)
- [Angular Docs](https://angular.io/docs)

---

**Last Updated**: February 2026
