# SMART LEARN AI — Security Specification (Phase 0 TDD)

## 1. Data Invariants

1. **Teacher Studio Isolation**: Unauthenticated users and `student` role accounts can NEVER read or write `textbooks`, `documents`, `systemSettings`, `schools`, or any `draft`/`archived` content in `units`, `lessons`, `activities`, or `assessments`.
2. **Published-Only Student Access**: Public/student queries against `lessons`, `units`, `activities`, and `assessments` MUST evaluate `resource.data.status == 'published'` at the Firestore rule layer. Queries without a matching filter are rejected with `PERMISSION_DENIED`.
3. **No Public Teacher Registration / Self-Assigned Roles**: Users cannot create or mutate their own `role` or `status` field in `/users/{userId}` to gain `teacher` or `super_admin` privileges. Only a verified `super_admin` can provision or update user roles.
4. **PII Isolation**: `/users/{userId}` contains `email` and is readable ONLY by `request.auth.uid == userId` or `isSuperAdmin()`. `/studentProfiles/{profileId}` is readable ONLY by `isAuthorizedTeacher()` or the owning `userId`.
5. **Email Verification Enforcement**: Every write operation and privileged RBAC check requires `request.auth.token.email_verified == true`.
6. **Referential & Temporal Integrity**: Child resources (`subjects`, `textbooks`, `units`, `lessons`, `activities`, `assessments`, `studentProfiles`, `studentProgress`) verify parent existence on creation where applicable, enforce `createdAt == request.time` / `updatedAt == request.time`, and keep `createdBy` / `createdAt` immutable on update.
7. **Strict Key Allowlists & Size Bounds**: Every create validates `keys().hasAll(...) && keys().hasOnly(...)`; every update validates `isValid[Entity](incoming())` and explicit `affectedKeys().hasOnly(...)`. Every string has a bounded `.size()` limit, and every single-document operation validates `isValidId(...)`.

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Return PERMISSION_DENIED)

1. **Privilege Escalation on Create**: Student/new user attempts `setDoc(/users/{uid}, { role: "teacher", status: "active", ... })` -> DENIED.
2. **Role Mutation on Update**: Authenticated teacher attempts `updateDoc(/users/{uid}, { role: "super_admin" })` -> DENIED.
3. **Email Spoof Without Verification**: Unverified auth token (`email_verified: false`) with bootstrapped admin email attempts write to `/systemSettings/default` -> DENIED.
4. **Unpublished Lesson Scraping**: Unauthenticated user or student attempts `getDocs(collection(db, "lessons"))` without `where("status", "==", "published")` -> DENIED.
5. **Direct Draft Lesson Read**: Student attempts `getDoc(/lessons/draft-lesson-1)` where `status == "draft"` -> DENIED.
6. **Teacher Document Exfiltration**: Student attempts `getDoc(/documents/lba-secret-1)` or `getDocs(collection(db, "textbooks"))` -> DENIED.
7. **Shadow Field Injection**: Authorized teacher attempts `updateDoc(/classes/class-1, { nameEn: "Class 1", isSystemVerified: true })` with unlisted key -> DENIED.
8. **ID Poisoning**: Authenticated teacher attempts `setDoc(/classes/../../evil$id, { ... })` with invalid path ID -> DENIED.
9. **Value Poisoning (Denial of Wallet)**: Teacher attempts `setDoc(/lessons/lesson-1, { titleEn: "<10KB string>", ... })` exceeding `maxLength: 180` -> DENIED.
10. **Cross-User PII Read**: Authenticated student A attempts `getDoc(/users/teacher-uid-B)` or `getDoc(/studentProfiles/student-B)` -> DENIED.
11. **Timestamp Forgery**: Teacher attempts `setDoc(/classes/class-1, { createdAt: "2020-01-01T00:00:00Z", ... })` where `createdAt != request.time` -> DENIED.
12. **Terminal Progress Tampering**: Student attempts to overwrite a `status: "completed"` record in `/studentProgress/{id}` -> DENIED (only authorized teachers may override completed status).
