# Concordia College Sahiwal (M.US STUDIES) — Firestore Security Specification

## 1. Core Data Invariants
1. **Strict Role Verification**: Only verified Google accounts (`request.auth.token.email_verified == true`) with a trusted `users/{uid}` role document (or the bootstrapped Super Admin email `zaid.xyz.786.86@gmail.com`) may access portal collections.
2. **Section Isolation**: A student's `sectionId` is pinned in `users/{uid}`. Students cannot list or read another student's private record, attendance, leave applications, results, or another section's chat messages.
3. **Immutable Audit Ownership**: `sectionMessages.senderUid` must equal `request.auth.uid` on create; `leaveApplications.studentId` must match the caller's `linkedEntityId` on create.
4. **No Plaintext Credentials**: `portalCredentials` stores only salted hashes (`salt`, `passcodeHash`) and denies `allow list` completely so accounts cannot be enumerated.
5. **Temporal & Volumetric Integrity**: Every string property enforces `.size()` bounds; server timestamps (`request.time`) are enforced on create/update timestamp fields.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unverified Email Spoof**: Signed-in user with `email_verified: false` attempting to access Super Admin or student collections -> **PERMISSION_DENIED**.
2. **Privilege Escalation on `users/{uid}`**: Student writing `{ role: 'super_admin' }` directly to `users/{uid}` -> **PERMISSION_DENIED**.
3. **Cross-Section Chat Read**: Student in `sec_1y_a` listing `sectionMessages` with `where('sectionId', '==', 'sec_1y_b')` -> **PERMISSION_DENIED**.
4. **Cross-Section Chat Spoof**: Student in `sec_1y_a` creating a message with `sectionId: 'sec_1y_b'` or `senderUid: 'other'` -> **PERMISSION_DENIED**.
5. **Shadow Field Injection**: Creating an inquiry or leave request with extra ghost field `isApprovedByAdmin: true` -> **PERMISSION_DENIED**.
6. **Student Self-Approving Leave**: Student updating their own `leaveApplications/{id}` to `{ status: 'approved' }` -> **PERMISSION_DENIED**.
7. **Unauthorized Result Tampering**: Student or unprivileged Teacher writing to `results/{id}` -> **PERMISSION_DENIED**.
8. **Unpublished Result Read**: Student attempting to read `results/{id}` where `published == false` -> **PERMISSION_DENIED**.
9. **Credential Enumeration**: Signed-in user calling `list` on `portalCredentials` -> **PERMISSION_DENIED**.
10. **PII Blanket Read**: Student calling `list` on `students` without scoping to own record -> **PERMISSION_DENIED**.
11. **Oversized ID Poisoning**: Attempting to write a document with a 200-character or invalid-character ID -> **PERMISSION_DENIED**.
12. **CMS Vandalism**: Non-admin user attempting to overwrite `siteConfig/main`, `branches`, or `gallery` -> **PERMISSION_DENIED**.
