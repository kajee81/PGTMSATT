# Victory Institute Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **Default-Deny Catch-All**: All paths not explicitly matched are denied for both `read` and `write`.
2. **Verified Authentication**: All standard writes require `request.auth != null` and `request.auth.token.email_verified == true`.
3. **Bootstrapped Teacher/Admin**: Admin privileges (`isAdmin()`) require either an existing document in `/admins/$(request.auth.uid)` OR a verified email matching `kageepan2mail@gmail.com` (`request.auth.token.email == 'kageepan2mail@gmail.com' && request.auth.token.email_verified == true`).
4. **PII Split Collection Isolation**: Student WhatsApp numbers are stored in `/students/{studentId}/private/{docId}` and are readable ONLY by the student owner (`request.auth.uid == studentId`) or `isAdmin()`, and only if the parent `/students/{studentId}` document exists (Master Gate).
5. **Strict Schema & Size Boundaries**: Every string field enforces explicit `.size()` boundaries matching `firebase-blueprint.json`, and every create operation enforces `hasAll` and `hasOnly` key checks.
6. **Temporal Integrity**: `createdAt` must equal `request.time` on creation and remain immutable on updates.
7. **Secure List Queries**: Every `allow list` rule restricts access via `resource.data` ownership (`resource.data.studentUid == request.auth.uid`) or `isAdmin()`, never delegating filtering to the client.

## 2. The "Dirty Dozen" Payloads (Designed to Fail with PERMISSION_DENIED)
1. **Payload 1 (Shadow Field Injection on StudentProfile)**:
   `{ "uid": "u1", "fullName": "Arun", "grade": "Grade 10", "medium": "Tamil", "createdAt": "<SERVER_TIME>", "isAdmin": true }` -> Rejected by `hasOnly()`.
2. **Payload 2 (Identity Spoofing on StudentProfile)**:
   Authenticated as `u2`, creating `/students/u1` with `{ "uid": "u1", ... }` -> Rejected by `uid == request.auth.uid && studentId == request.auth.uid`.
3. **Payload 3 (Unverified Email Admin Spoof)**:
   Token has `email: "kageepan2mail@gmail.com"`, `email_verified: false` attempting to create `/materials/m1` -> Rejected by `email_verified == true`.
4. **Payload 4 (Invalid Enum Grade)**:
   `{ "uid": "u1", "fullName": "Arun", "grade": "Grade 13", "medium": "Tamil", "createdAt": "<SERVER_TIME>" }` -> Rejected by grade enum check.
5. **Payload 5 (PII Read by Non-Owner)**:
   Authenticated as `u2`, reading `/students/u1/private/info` -> Rejected by `isOwner(studentId) || isAdmin()`.
6. **Payload 6 (Orphaned PII Subcollection Write - Master Gate Violation)**:
   Authenticated as `u1`, writing `/students/u1/private/info` when `/students/u1` does not exist -> Rejected by `exists(/databases/$(database)/documents/students/$(studentId))`.
7. **Payload 7 (Denial-of-Wallet 2KB ID Poisoning)**:
   Creating `/attendance/<2000-char-id>` -> Rejected by `isValidId()`.
8. **Payload 8 (Client Timestamp Forgery)**:
   Creating `/attendance/a1` with `createdAt` in the past -> Rejected by `incoming().createdAt == request.time`.
9. **Payload 9 (Student Creating Class Material)**:
   Non-admin student attempting to create `/materials/m1` -> Rejected by `isAdmin()`.
10. **Payload 10 (Terminal State Mutation on Verified Payment)**:
    Updating `/payments/p1` after `status == 'verified'` by a non-admin -> Rejected by terminal state lock.
11. **Payload 11 (Value Poisoning on Update)**:
    Updating `fullName` on `/students/u1` with a 5,000-character string -> Rejected by `isValidStudentProfile(incoming())` wrapping the update block.
12. **Payload 12 (Blanket List Scraping on Payments)**:
    Authenticated as `u2`, running an unconstrained `list` query on `/payments` without filtering `studentUid == 'u2'` -> Rejected by `resource.data.studentUid == request.auth.uid || isAdmin()`.
