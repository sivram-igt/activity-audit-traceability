# Key Use Cases - Activity Audit & Traceability System

## 📖 Document Overview

This document outlines the primary use cases for the Activity Audit & Traceability system, describing how different user roles interact with the system and the key scenarios it supports.

---

## 👥 Actors

### Primary Actors
1. **Administrator (Admin)** - Full system access, can view/export all audit logs
2. **Auditor** - Can view and export audit logs for compliance review
3. **Regular User** - Performs business operations that generate audit trails
4. **System** - Backend application that automatically captures audit events

### Secondary Actors
- **External Compliance System** - May consume exported audit data
- **Security Monitoring Tools** - May integrate with audit logs

---

## 🎯 Core Use Cases

### UC-001: Perform Audited Business Operation
**Actor**: Regular User  
**Goal**: Complete a business task while automatically generating an audit trail  
**Precondition**: User is authenticated  

#### Main Flow
1. User authenticates with valid credentials (user/user123)
2. User performs a business operation (e.g., creates an order)
   ```
   POST /api/demo/orders
   Body: {"customerName": "John Doe", "amount": 100.00}
   ```
3. System intercepts the method call via `@Auditable` annotation
4. System captures audit details:
   - Username: "user"
   - Action: "CREATE_ORDER"
   - Timestamp: Current datetime
   - Entity type: "Order"
   - Entity ID: Generated order ID
   - IP Address: User's IP
5. System executes the business logic
6. System saves the audit log to database
7. Operation completes successfully

#### Success Criteria
- Business operation executes successfully
- Audit log is created with complete information
- User receives successful response
- Audit log is immediately available for review

#### Alternative Flows
**AF-001a: Operation Fails**
- At step 5, if business logic throws exception
- System still logs the audit entry with error details
- User receives error response
- Audit log shows failed operation status

**AF-001b: Sensitive Data Present**
- If request contains sensitive fields (password, SSN, etc.)
- System automatically redacts these fields in audit details
- Only non-sensitive data is stored in audit log

#### Postcondition
- Audit record exists in database
- Record is searchable and exportable by Admin/Auditor

---

### UC-002: Search Audit Logs
**Actor**: Administrator or Auditor  
**Goal**: Find specific audit records based on search criteria  
**Precondition**: User has ADMIN or AUDITOR role  

#### Main Flow
1. User authenticates as admin (admin/admin123) or auditor (auditor/auditor123)
2. User accesses audit log endpoint:
   ```
   GET /api/audit-logs?user=john&action=CREATE_ORDER&from=2026-01-01&to=2026-02-04&page=0&size=20
   ```
3. System validates user has appropriate role
4. System applies search filters:
   - Username contains "john"
   - Action equals "CREATE_ORDER"
   - Timestamp between Jan 1 - Feb 4, 2026
5. System queries database using JPA Specifications
6. System returns paginated results (20 records per page)
7. User reviews the filtered audit logs

#### Success Criteria
- Only matching records are returned
- Results are properly paginated
- Response includes total count and page metadata
- All audit details are visible to authorized user

#### Alternative Flows
**AF-002a: No Matching Records**
- At step 6, if no records match criteria
- System returns empty result set with count=0
- User sees "No audit logs found" message

**AF-002b: Unauthorized Access**
- At step 3, if user has only ROLE_USER
- System returns 403 Forbidden
- User cannot access audit logs

**AF-002c: No Filters Applied**
- If user provides no search parameters
- System returns all audit logs with default pagination
- Latest records appear first

#### Postcondition
- User has reviewed relevant audit information
- No changes to audit data

---

### UC-003: Export Audit Logs to CSV
**Actor**: Administrator or Auditor  
**Goal**: Download audit logs for offline analysis or compliance reporting  
**Precondition**: User has ADMIN or AUDITOR role  

#### Main Flow
1. User authenticates as admin or auditor
2. User optionally applies filters (same as UC-002)
3. User calls export endpoint:
   ```
   GET /api/audit-logs/export?action=DELETE_ORDER&from=2026-01-01
   ```
4. System validates user permissions
5. System queries filtered audit records
6. System formats data as CSV with headers:
   ```
   ID,Timestamp,Username,Action,Entity Type,Entity ID,Details,IP Address
   ```
7. System sets response headers:
   - Content-Type: text/csv
   - Content-Disposition: attachment; filename=audit-logs-YYYYMMDD.csv
8. User receives CSV file download
9. User opens file in Excel/Sheets for analysis

#### Success Criteria
- CSV file contains all filtered records
- File is properly formatted and parseable
- Column headers are descriptive
- Timestamps are in readable format
- Special characters are properly escaped

#### Alternative Flows
**AF-003a: Large Export**
- If result set exceeds 10,000 records
- System could implement streaming or batch export
- User receives notification when export is ready

**AF-003b: Export Fails**
- If system error during CSV generation
- System returns 500 error with message
- User can retry the export

#### Postcondition
- User has offline copy of audit data
- Original audit logs remain unchanged
- Export action itself may be audited (meta-audit)

---

### UC-004: Review Compliance for Specific User
**Actor**: Auditor  
**Goal**: Investigate all activities performed by a specific user  
**Precondition**: Auditor is authenticated  

#### Main Flow
1. Auditor receives request to review user "john.smith" activities
2. Auditor logs in with auditor credentials
3. Auditor searches audit logs:
   ```
   GET /api/audit-logs?user=john.smith&from=2026-01-01&to=2026-01-31
   ```
4. System returns all actions by john.smith in January 2026
5. Auditor reviews the activity timeline:
   - 10 CREATE_ORDER operations
   - 5 UPDATE_ORDER_STATUS operations
   - 2 DELETE_ORDER operations
6. Auditor identifies suspicious DELETE_ORDER on sensitive order
7. Auditor exports detailed report for investigation
8. Auditor documents findings in compliance system

#### Success Criteria
- Complete activity history is retrieved
- Chronological order is maintained
- All relevant details are available
- Auditor can correlate activities with business events

#### Alternative Flows
**AF-004a: No Activity Found**
- User performed no audited actions in period
- Empty result confirms user inactivity
- May indicate account was inactive or suspended

**AF-004b: Suspicious Pattern Detected**
- Multiple failed operations detected
- Unusual activity times (e.g., 3 AM)
- Auditor escalates to security team
- Additional investigation initiated

---

### UC-005: Implement Auditing for New Feature
**Actor**: Developer (System Administrator)  
**Goal**: Add audit logging to a new business operation  
**Precondition**: Developer has access to codebase  

#### Main Flow
1. Developer creates new REST endpoint for payment processing
2. Developer adds `@Auditable` annotation:
   ```java
   @PostMapping("/payments")
   @Auditable(
       action = "PROCESS_PAYMENT",
       entityType = "Payment",
       extractEntityId = true,
       redactFields = {"cardNumber", "cvv"}
   )
   public Payment processPayment(@RequestBody PaymentDto dto) {
       return paymentService.process(dto);
   }
   ```
3. Developer deploys the change
4. System automatically recognizes the annotation
5. When user calls the endpoint, AOP aspect intercepts
6. Audit log is automatically created
7. Developer verifies in H2 console that audit records appear

#### Success Criteria
- No custom logging code required
- Audit capture is transparent to business logic
- Sensitive fields are automatically redacted
- Audit logs are immediately searchable

#### Alternative Flows
**AF-005a: Complex Entity ID Extraction**
- If entity ID is nested in response
- Developer implements custom `EntityIdExtractor`
- Aspect uses custom extractor for this entity type

**AF-005b: Custom Audit Details**
- Developer needs additional context in audit log
- Developer extends `AuditLog` entity with custom fields
- Modifies `AuditAspect` to populate custom fields

---

### UC-006: Investigate Security Incident
**Actor**: Security Administrator  
**Goal**: Trace unauthorized access or data breach  
**Precondition**: Security incident has been detected  

#### Main Flow
1. Security alert indicates possible data breach on Feb 3, 2026
2. Admin logs in to investigate
3. Admin searches for all DELETE operations on that day:
   ```
   GET /api/audit-logs?action=DELETE_ORDER&from=2026-02-03T00:00:00&to=2026-02-03T23:59:59
   ```
4. System returns 47 DELETE_ORDER operations
5. Admin identifies unusual pattern:
   - User "temp.contractor" deleted 42 orders
   - All deletions occurred between 2-3 AM
   - Orders belonged to VIP customers
6. Admin exports detailed report
7. Admin cross-references with access logs
8. Admin confirms unauthorized access
9. Admin disables temp.contractor account
10. Admin notifies security team and legal

#### Success Criteria
- Complete audit trail is available
- Timeline of events is clear
- Perpetrator is identified
- Evidence is preserved for investigation

#### Alternative Flows
**AF-006a: Missing Audit Logs**
- Critical operation was not annotated with `@Auditable`
- Admin cannot determine full scope of breach
- Lesson learned: add auditing to all sensitive operations

**AF-006b: IP Address Helps Identify Source**
- Audit log shows IP address of attacker
- IP is traced to unauthorized location
- Additional security measures are implemented

---

### UC-007: Generate Compliance Report
**Actor**: Compliance Officer (Auditor Role)  
**Goal**: Create monthly compliance report for regulatory requirements  
**Precondition**: Month has ended, audit logs exist  

#### Main Flow
1. Compliance officer logs in on Feb 1, 2026
2. Officer needs January 2026 report
3. Officer exports all audit logs for January:
   ```
   GET /api/audit-logs/export?from=2026-01-01&to=2026-01-31
   ```
4. System generates CSV with 15,234 audit records
5. Officer imports CSV into compliance software
6. Software generates statistics:
   - Total operations: 15,234
   - Operations by action type
   - Operations by user
   - Peak activity times
   - Failed operations count
7. Officer reviews anomalies
8. Officer approves report
9. Report is submitted to regulatory body

#### Success Criteria
- Complete audit data for reporting period
- Data is accurate and unmodified
- Format is compatible with compliance tools
- Report meets regulatory requirements

#### Alternative Flows
**AF-007a: Anomaly Detected**
- Unusual spike in failed operations detected
- Officer investigates further (See UC-006)
- Additional documentation is required

**AF-007b: Data Retention Requirement**
- Regulations require 7-year retention
- Admin configures database backup strategy
- Old audit logs are archived but remain accessible

---

### UC-008: Real-time Monitoring Dashboard
**Actor**: Operations Team  
**Goal**: Monitor system activity in real-time  
**Precondition**: Dashboard UI is implemented (Future Enhancement)  

#### Main Flow
1. Operations team opens monitoring dashboard
2. Dashboard polls `/api/audit-logs` every 5 seconds
3. System returns latest audit entries
4. Dashboard displays:
   - Recent activity stream (last 50 operations)
   - Active users count
   - Operations per minute graph
   - Failed operations alerts
5. Team observes normal activity patterns
6. System health is confirmed

#### Success Criteria
- Dashboard updates automatically
- Performance impact is minimal
- Critical events are highlighted
- Team can quickly spot anomalies

#### Alternative Flows
**AF-008a: High Activity Alert**
- Operations per minute exceeds threshold
- Dashboard highlights the spike in red
- Team investigates cause (marketing campaign, attack, etc.)

**AF-008b: Failed Operations Spike**
- Dashboard shows increase in failed operations
- Team checks logs for specific error patterns
- Team may restart services or escalate to developers

---

### UC-009: Bulk Data Migration with Audit Trail
**Actor**: Data Migration Script (System)  
**Goal**: Migrate data from legacy system while maintaining audit trail  
**Precondition**: Migration script is prepared  

#### Main Flow
1. Admin executes migration script
2. Script authenticates as "migration-service" user
3. Script reads 10,000 records from legacy database
4. For each record:
   - Script calls `POST /api/demo/orders` with legacy data
   - System audits each creation as "CREATE_ORDER"
   - Entity ID is stored in audit log
5. Migration completes successfully
6. Admin reviews audit logs to confirm all migrations logged
7. Admin can track which records were migrated and when

#### Success Criteria
- All migrations are audited
- Audit logs clearly identify migration source
- Data lineage is preserved
- Failed migrations are logged for retry

#### Alternative Flows
**AF-009a: Partial Migration Failure**
- 200 out of 10,000 records fail validation
- Audit logs capture both successes and failures
- Admin can query for failed migrations only
- Failed records are corrected and re-migrated

---

### UC-010: Integrate with External SIEM System
**Actor**: Security Information and Event Management (SIEM) Tool  
**Goal**: Ingest audit logs into centralized security monitoring  
**Precondition**: SIEM integration is configured  

#### Main Flow
1. SIEM tool polls audit API every 1 minute
2. SIEM calls: `GET /api/audit-logs?from=<last-poll-time>`
3. System returns new audit entries since last poll
4. SIEM ingests audit data into central database
5. SIEM correlates audit logs with:
   - Network logs
   - Authentication logs
   - Application logs
6. SIEM runs anomaly detection algorithms
7. Security team monitors SIEM dashboard

#### Success Criteria
- Audit logs are available via REST API
- Pagination supports large volumes
- SIEM can reliably poll without overload
- Audit data enriches security posture

#### Alternative Flows
**AF-010a: API Rate Limiting**
- SIEM polls too frequently
- System implements rate limiting
- SIEM adjusts polling interval

**AF-010b: Push-based Integration**
- Instead of polling, system pushes events to SIEM
- System implements webhook or message queue
- Real-time event streaming to SIEM

---

## 🔄 Use Case Relationships

### Dependency Matrix

| Use Case | Depends On | Extends | Includes |
|----------|-----------|---------|----------|
| UC-001 | - | - | - |
| UC-002 | UC-001 | - | - |
| UC-003 | UC-002 | UC-002 | - |
| UC-004 | UC-002, UC-003 | UC-002 | UC-003 |
| UC-005 | - | - | UC-001 |
| UC-006 | UC-002, UC-003 | UC-004 | UC-002, UC-003 |
| UC-007 | UC-003 | UC-003 | - |
| UC-008 | UC-002 | UC-002 | - |
| UC-009 | UC-001 | UC-001 | - |
| UC-010 | UC-002 | UC-002 | - |

---

## 📊 Use Case Priority

### Must-Have (P0)
- UC-001: Perform Audited Business Operation
- UC-002: Search Audit Logs
- UC-005: Implement Auditing for New Feature

### Should-Have (P1)
- UC-003: Export Audit Logs to CSV
- UC-004: Review Compliance for Specific User
- UC-006: Investigate Security Incident

### Nice-to-Have (P2)
- UC-007: Generate Compliance Report
- UC-008: Real-time Monitoring Dashboard
- UC-009: Bulk Data Migration with Audit Trail
- UC-010: Integrate with External SIEM System

---

## 🎬 Sample Scenarios

### Scenario 1: End-to-End Order Lifecycle
```
1. User "alice" creates order #1001 → Audited as CREATE_ORDER
2. User "bob" updates order #1001 status to SHIPPED → Audited as UPDATE_ORDER_STATUS
3. User "charlie" marks order #1001 as DELIVERED → Audited as UPDATE_ORDER_STATUS
4. Admin "admin" searches for order #1001 history → Sees complete lifecycle
5. Auditor exports report showing order #1001 chain of custody
```

### Scenario 2: Security Breach Detection
```
1. Attacker compromises "contractor.temp" account
2. Attacker deletes 50 critical orders → All audited as DELETE_ORDER
3. Security monitoring detects unusual activity volume
4. Admin searches audit logs for "contractor.temp" + "DELETE_ORDER"
5. Admin identifies all affected orders
6. Admin disables compromised account
7. Dev team restores deleted orders from backup
8. Auditor exports incident report for legal team
```

### Scenario 3: Compliance Audit
```
1. External auditor requests proof of data access controls
2. Internal auditor logs into system
3. Auditor demonstrates:
   - All data modifications are logged
   - User actions are traceable to individuals
   - Audit logs are tamper-evident (append-only)
   - Sensitive data is redacted
4. Auditor exports sample audit records
5. External auditor validates compliance
6. Company passes audit successfully
```

---

## 🧪 Test Cases Summary

Each use case should have corresponding test cases:

### UC-001 Test Cases
- TC-001-001: Successful audited operation
- TC-001-002: Failed operation still creates audit log
- TC-001-003: Sensitive fields are redacted
- TC-001-004: Entity ID is correctly extracted

### UC-002 Test Cases
- TC-002-001: Filter by username
- TC-002-002: Filter by action type
- TC-002-003: Filter by date range
- TC-002-004: Combined filters
- TC-002-005: Pagination works correctly
- TC-002-006: Unauthorized user gets 403

### UC-003 Test Cases
- TC-003-001: CSV export with all fields
- TC-003-002: CSV export with filters applied
- TC-003-003: Large export (10K+ records)
- TC-003-004: Special characters are escaped

---

## 🔐 Security Considerations

### Access Control
- **Audit Log Viewing**: Restricted to ADMIN and AUDITOR roles only
- **Audit Log Export**: Same restrictions as viewing
- **Audit Log Modification**: No API exists; logs are append-only
- **Audit Log Deletion**: Only via database admin (not exposed via API)

### Data Privacy
- Sensitive fields must be configured for redaction
- PII should not appear in audit logs unless necessary
- IP addresses are captured but may need anonymization per GDPR

### Audit Trail Integrity
- Audit logs should be write-once (no updates)
- Consider blockchain or hash chaining for tamper-evidence
- Regular backups to prevent data loss
- Separate database or read-replica for audit data

---

## 📈 Metrics & KPIs

### Operational Metrics
- **Audit Log Volume**: Records per day/hour
- **API Response Time**: p50, p95, p99 for search queries
- **Export Performance**: Time to generate large CSV files
- **Storage Growth**: Database size over time

### Compliance Metrics
- **Coverage**: Percentage of critical operations that are audited
- **Retention Compliance**: Audit logs meeting retention policy
- **Access Audits**: Number of times audit logs were accessed
- **Incident Response Time**: Time from alert to investigation completion

---

## 🚀 Future Enhancements

### Advanced Use Cases (Roadmap)
1. **UC-011**: Audit Log Anomaly Detection (AI/ML)
2. **UC-012**: User Behavior Analytics
3. **UC-013**: Automated Compliance Report Generation
4. **UC-014**: Audit Log Retention Policy Automation
5. **UC-015**: Multi-tenant Audit Isolation
6. **UC-016**: Audit Log Encryption at Rest
7. **UC-017**: Blockchain-based Audit Trail
8. **UC-018**: Natural Language Query Interface
9. **UC-019**: Audit Log Replay/Time Travel
10. **UC-020**: Cross-system Audit Correlation

---

## 📝 Use Case Template

For adding new use cases, use this template:

```markdown
### UC-XXX: [Use Case Title]
**Actor**: [Primary Actor]
**Goal**: [What the actor wants to achieve]
**Precondition**: [System state before use case begins]

#### Main Flow
1. [Step 1]
2. [Step 2]
...

#### Success Criteria
- [Criterion 1]
- [Criterion 2]

#### Alternative Flows
**AF-XXXa: [Alternative Flow Title]**
- [Describe deviation from main flow]

#### Postcondition
- [System state after successful completion]
```

---

## 📚 References

- **Spring AOP Documentation**: https://docs.spring.io/spring-framework/docs/current/reference/html/core.html#aop
- **Spring Security**: https://spring.io/projects/spring-security
- **Audit Logging Best Practices**: OWASP Logging Cheat Sheet
- **Compliance Standards**: SOC 2, GDPR, HIPAA audit requirements

---

**Document Version**: 1.0  
**Last Updated**: February 4, 2026  
**Author**: System Documentation  
**Review Date**: Q2 2026
