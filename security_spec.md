# Security Specification — Future Youth Band

## 1. Data Invariants
1. **No Public Reads on PII**: `bookings` and `workerApplications` contain personal phone numbers, locations, and private admin notes. Only verified admins (`isAdmin()`) may `get`, `list`, `update`, or `delete` them.
2. **Guest Submissions Allowed Only with Locked Defaults**: Unauthenticated visitors may `create` documents in `bookings` (only with `status == 'Pending'` and `adminNotes == ''`) and `workerApplications` (only with `status == 'New'` and `adminNotes == ''`).
3. **Immutable Price Snapshots & Creation Timestamps**: `createdAt` must equal `request.time` on creation and cannot be altered on update. `updatedAt` must equal `request.time` on write.
4. **Public Read-Only Catalog**: `websiteSettings`, `services`, `packages`, `gallery`, `faqs`, and `chatbotKnowledge` are readable publicly, and writable exclusively by `isAdmin()`.
5. **Admin Registry Protection**: Only existing verified admins or the bootstrapped verified owner email (`rboakye150@gmail.com`) can manage `admins`.
6. **Strict Keys & Bounded Lengths**: Every create enforces `hasAll` + `hasOnly` and bounds string/array/number fields to prevent shadow fields and denial-of-wallet payloads.

## 2. The "Dirty Dozen" Rejected Payloads
1. Guest booking with `status: "Confirmed"` (State Shortcutting) -> DENIED
2. Guest booking with `adminNotes: "Approved free"` (Privilege/Note Injection) -> DENIED
3. Guest booking with extra ghost field `isPaid: true` (Shadow Field) -> DENIED
4. Guest booking with `referenceNumber: "FAKE"` (Pattern Poisoning) -> DENIED
5. Guest booking with `eventDate: "not-a-date"` (Format Violation) -> DENIED
6. Guest reading/listing `/bookings` (PII Exfiltration) -> DENIED
7. Non-admin reading/listing `/workerApplications` (PII Exfiltration) -> DENIED
8. Spoofed unverified admin token (`email_verified: false`) (Email Spoofing) -> DENIED
9. Guest worker application with `status: "Accepted"` (State Shortcutting) -> DENIED
10. Non-admin modifying `/services/{id}` price to `0` (Catalog Tampering) -> DENIED
11. Guest booking with 5000-character `fullName` or client-spoofed `createdAt` (Resource/Time Poisoning) -> DENIED
12. Non-admin writing to `/admins/{uid}` to self-escalate (Privilege Escalation) -> DENIED

## 3. Verification Matrix
All 12 payloads are blocked by `firestore.rules` boolean gates verified via ESLint `@firebase/eslint-plugin-security-rules` and code-path audit.
