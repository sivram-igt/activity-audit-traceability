# New Features Guide

## 🚀 Real-Time Audit Monitoring with WebSocket

### Overview
The application now supports real-time audit log updates via WebSocket/STOMP protocol. When any auditable action occurs, all connected clients receive instant notifications without needing to refresh.

### How It Works

#### Backend (Spring)
1. **WebSocket Configuration** (`WebSocketConfig.java`):
   - STOMP endpoint: `ws://localhost:8080/ws-audit`
   - Message broker: `/topic` prefix for broadcasting
   - SockJS fallback for browsers without WebSocket support

2. **Broadcasting Events** (`AuditAspect.java`):
   ```java
   // After saving audit log to database
   messagingTemplate.convertAndSend("/topic/audit-logs", log);
   ```

#### Frontend (Angular)
1. **RX STOMP Client** (`audit-log.component.ts`):
   - Connects to backend WebSocket endpoint on component init
   - Subscribes to `/topic/audit-logs` topic
   - Automatically prepends new logs using Angular Signals

2. **Angular Signals Integration**:
   ```typescript
   this.logs.update(logs => [newLog, ...logs]);
   ```
   - No manual change detection needed
   - View updates automatically

### Testing Real-Time Updates

1. Open audit dashboard in browser: `http://localhost:4200/admin/audit-logs`
2. Login as admin/admin123
3. In another terminal, create an order:
   ```bash
   curl -u user:user123 -X POST http://localhost:8080/api/demo/orders \
     -H "Content-Type: application/json" \
     -d '{"customerName":"Test User","product":"Widget"}'
   ```
4. Watch the new audit log appear instantly in the dashboard! 🎉

---

## 🔄 Angular Signals for Reactive State

### What are Signals?
Angular Signals are a new reactive primitive that provides fine-grained reactivity. They automatically track dependencies and trigger view updates when changed.

### Usage in Audit Component

**Before (Traditional)**:
```typescript
logs: AuditLog[] = [];
loading = false;
```

**After (Signals)**:
```typescript
logs = signal<AuditLog[]>([]);
loading = signal(false);
```

### Benefits
- ✅ **Automatic Change Detection**: View updates when signal changes
- ✅ **Fine-Grained Reactivity**: Only affected parts of UI re-render
- ✅ **Type-Safe**: Full TypeScript support
- ✅ **Composable**: Can derive computed values from signals

### Template Usage
```html
<div *ngIf="loading()">Loading...</div>
<div *ngIf="error()">{{ error() }}</div>
<tr *ngFor="let log of logs()">...</tr>
```

Note: Access signals with function call syntax `logs()` instead of `logs`

---

## 📝 Angular Reactive Forms

### What Changed?
Migrated from template-driven forms to reactive forms for better type safety and testability.

### Before (Template-Driven)
```typescript
filters = { user: '', action: '', from: '', to: '' };
```
```html
<input [(ngModel)]="filters.user" />
```

### After (Reactive Forms)
```typescript
filterForm: FormGroup;

constructor(private fb: FormBuilder) {
  this.filterForm = this.fb.group({
    user: [''],
    action: [''],
    from: [''],
    to: ['']
  });
}
```
```html
<form [formGroup]="filterForm">
  <input formControlName="user" />
</form>
```

### Benefits
- ✅ **Type Safety**: FormControl types known at compile time
- ✅ **Validation**: Built-in and custom validators
- ✅ **Testability**: Can test form logic without DOM
- ✅ **Reactive**: Observable-based for complex scenarios

### Accessing Form Values
```typescript
const filters = this.filterForm.value;
// filters.user, filters.action, etc.
```

---

## 🔌 Service Provider Interface (SPI) Pattern

### What is SPI?
A design pattern that allows multiple implementations of an interface to be discovered and used at runtime. Perfect for extensibility!

### Implementation

#### 1. Interface (`IdExtractor.java`)
```java
public interface IdExtractor {
  String extract(Auditable auditable, Object[] args, Object result);
  default int getPriority() { return 100; }
}
```

#### 2. Default Implementation (`ReflectionIdExtractor.java`)
Uses reflection to find `getId()` methods (priority: 999 - lowest)

#### 3. Custom Extractors (You can add!)
Create a new class implementing `IdExtractor`:

```java
@Component
public class CustomIdExtractor implements IdExtractor {
  @Override
  public String extract(Auditable auditable, Object[] args, Object result) {
    // Your custom logic here
    if (auditable.action().equals("SPECIAL_ACTION")) {
      return "custom-id-" + System.currentTimeMillis();
    }
    return null; // Let other extractors try
  }

  @Override
  public int getPriority() {
    return 10; // High priority - runs before default
  }
}
```

#### 4. Composite Extractor (`EntityIdExtractor.java`)
Automatically discovers all implementations via Spring DI and tries them in priority order:

```java
@Component
@RequiredArgsConstructor
public class EntityIdExtractor {
  private final List<IdExtractor> extractors;
  
  public String extract(...) {
    return extractors.stream()
      .sorted(Comparator.comparingInt(IdExtractor::getPriority))
      .map(extractor -> extractor.extract(...))
      .filter(id -> id != null)
      .findFirst()
      .orElse(null);
  }
}
```

### Benefits
- ✅ **Extensible**: Add new extractors without modifying existing code
- ✅ **Prioritized**: Control execution order
- ✅ **Clean**: Separation of concerns
- ✅ **Stream-Based**: Uses Java Streams for elegant composition

---

## 📊 Stream API Enhancements

### 1. Specification Composition
**File**: `AuditLogController.java`

**Before**:
```java
Specification<AuditLog> spec = Specification.where(null);
if (user != null && !user.isBlank()) 
  spec = spec.and(AuditLogSpecs.userEquals(user));
// ... more conditions
```

**After (Streams)**:
```java
Specification<AuditLog> spec = Stream.of(
  user != null ? AuditLogSpecs.userEquals(user) : null,
  action != null ? AuditLogSpecs.actionEquals(action) : null,
  from != null ? AuditLogSpecs.timestampBetween(from, to) : null
)
.filter(Objects::nonNull)
.reduce(Specification.where(null), Specification::and);
```

**Benefits**:
- Declarative style
- No intermediate variables
- Functional composition

### 2. CSV Export
**File**: `AuditLogController.java`

**Before**:
```java
for (AuditLog log : logs) {
  w.printf("%s,%s,...", log.getTimestamp(), ...);
}
```

**After (Streams)**:
```java
logs.stream()
  .map(log -> String.format("%s,%s,...", log.getTimestamp(), ...))
  .forEach(w::println);
```

**Benefits**:
- Functional pipeline
- Easy to add transformations (map, filter, sorted)
- Parallel processing potential

---

## 🛠️ Setup Requirements

### Backend
No additional setup needed - WebSocket support included in Spring Boot starter.

### Frontend

#### Install Dependencies
```bash
npm install @stomp/rx-stomp sockjs-client
npm install --save-dev @types/sockjs-client
```

#### Import ReactiveFormsModule
In your app module:
```typescript
import { ReactiveFormsModule } from '@angular/forms';

@NgModule({
  imports: [
    ReactiveFormsModule,
    // ... other imports
  ]
})
```

#### Configure Proxy (Development)
Create `proxy.conf.json`:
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

---

## 🎯 Summary

All features from the original requirements are now fully implemented:

| Feature | Status | Files |
|---------|--------|-------|
| Java Stream API | ✅ | AuditLogController.java |
| Custom Annotations | ✅ | Auditable.java, @Auditable usage |
| AOP | ✅ | AuditAspect.java |
| Lombok | ✅ | AuditLog, Order, OrderDto |
| Spring Messaging | ✅ | WebSocketConfig.java, AuditAspect.java |
| SPI Pattern | ✅ | IdExtractor.java, implementations |
| Angular Signals | ✅ | audit-log.component.ts |
| Reactive Forms | ✅ | audit-log.component.ts/html |
| RX STOMP WebSocket | ✅ | audit-log.component.ts |

The application now provides a complete, modern, production-ready audit logging system with real-time updates! 🚀
