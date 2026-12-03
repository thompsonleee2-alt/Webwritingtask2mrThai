# Firestore Security Specification (`security_spec.md`)

## 1. Data Invariants
1. **Default Deny**: All unmatched Firestore paths are strictly denied (`allow read, write: if false`).
2. **Verified Identity**: Every authenticated read/write requires `request.auth != null && request.auth.token.email_verified == true`.
3. **Learner Ownership & PII Isolation**: A `/learners/{learnerId}` document contains PII (`fullName`, `email`, `dob`). Only the owning user (`learnerId == request.auth.uid && resource.data.ownerUid == request.auth.uid`) or the verified Owner (`thompsonleee2@gmail.com` or `/admins/{uid}`) may read, list, update, or delete it.
4. **Immutable Fields**: `id`, `ownerUid`, and `createdAt` cannot be changed after creation.
5. **Strict Server Timestamps & Bounded Payloads**: `createdAt` and `updatedAt` must equal `request.time`. Every string, ID, map, and list is length-bounded.
6. **Teacher-Only Access Control**: Learners can only create accounts with `accessStatus: 'pending'`, `expiresAt: ''`, `grantedMonths: 0`, and are strictly forbidden from modifying `accessStatus`, `expiresAt`, `grantedMonths`, or `accessUpdatedAt` on update.

## 2. Dirty Dozen Adversarial Payloads (Must Return `PERMISSION_DENIED`)
1. Unauthenticated read or write on `/learners/{uid}`.
2. Unverified email token (`email_verified: false`) attempting `create` or `read` even with admin email string (Email Spoofing).
3. Learner A (`uidA`) reading or listing Learner B (`uidB`)'s document (`get` / `list` PII leak).
4. Learner A creating `/learners/uidB` or setting `ownerUid: "uidB"` (Identity Spoofing).
5. Learner adding a ghost/shadow field (e.g. `isAdmin: true`) during create or update (Shadow Update).
6. Learner attempting to mutate `ownerUid` or `createdAt` during update (Immortal Field bypass).
7. Learner providing client-forged `createdAt` or `updatedAt` != `request.time` (Timestamp spoofing).
8. Learner injecting oversized `fullName` (> 120 chars) or invalid ID characters (`"../bad"`).
9. Learner forging `isDemo: true` or `accessStatus: 'active'` / `grantedMonths: 12` on self-created document (Privilege Escalation).
10. Non-admin attempting `create`, `update`, or `delete` on `/admins/{uid}` (Self-Assigned Role escalation).
11. Learner sending `levelHistory` containing non-map element or > 20 items (Array Poisoning).
12. Learner updating `accessStatus`, `expiresAt`, or `grantedMonths` on their own profile (Access Control Bypass).

