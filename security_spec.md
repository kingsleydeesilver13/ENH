# Exam Nest Hub (ENH) — Security Specification

## 1. Data Invariants
1. **Strict 5-Admin Ceiling**: `/adminSlots/{slotId}` only accepts `slotId` in `['1','2','3','4','5']`. No 6th admin document or slot can ever be created.
2. **Primary Admin Immutability**: Slots `'1'` and `'2'` hold `role == 'primary'`. Neither `/adminSlots/1`, `/adminSlots/2`, nor any `/admins/{uid}` with `role == 'primary'` can be deleted by anyone (including the other Primary Admin).
3. **Secondary Admin Hierarchy**: Slots `'3'`, `'4'`, `'5'` hold `role == 'secondary'`. Only verified Primary Admins can assign, edit, or revoke Secondary Admin slots/records. Secondary Admins cannot modify `/adminSlots` or `/admins` for others.
4. **PII Isolation**: `/registrations`, `/students`, and `/subsidiaryWaitlist` contain phone numbers/names/emails. Public visitors may only `create` valid registrations and waitlist signups. Reads, lists, updates, and deletes on PII collections are strictly admin-only.
5. **Protected Student Materials**: `/materials` requires `request.auth != null` to read/list, while only verified admins can create/update/delete.
6. **Temporal & Schema Integrity**: Every create/update validates required and allowed keys (`hasAll` + `hasOnly`), string length bounds, ID format regex, and server timestamp (`request.time`).

## 2. The "Dirty Dozen" Attack Payloads
1. **6th Admin Slot Injection**: `setDoc('/adminSlots/6', { slot: 6, role: 'secondary', ... })` -> DENIED.
2. **Primary Admin Self/Cross Deletion**: `deleteDoc('/admins/primaryUid1')` by `primaryUid2` -> DENIED.
3. **Secondary Admin Escalation**: Secondary admin writes `/adminSlots/3` with `role: 'primary'` -> DENIED.
4. **Secondary Admin Adding Another Admin**: Secondary admin writes `/adminSlots/4` -> DENIED.
5. **Email Spoofing Attack**: User with `email == 'kingsleydeesilver@gmail.com'` and `email_verified == false` attempts to claim Slot 1 -> DENIED.
6. **Public Registration PII Scrape**: Unauthenticated or non-admin calls `list('/registrations')` -> DENIED.
7. **Shadow Field Injection on Registration**: Public registration includes `{ isApproved: true, status: 'enrolled' }` -> DENIED.
8. **Value Poisoning on Pricing**: Non-admin or admin attempts `price: "free"` or `features` array with 50 items -> DENIED.
9. **Unauthenticated Material Read**: Anonymous visitor reads `/materials/waec-2026-math` -> DENIED.
10. **ID Poisoning**: Creating document with 200-char ID or special characters `$bad!` -> DENIED.
11. **Timestamp Forgery**: Registration submitted with client backdated `createdAt` != `request.time` -> DENIED.
12. **Public Banner Hijack**: Non-admin updates `/siteConfig/main` with malicious `heroBannerUrl` -> DENIED.

## 3. Rules Verification Checklist
- Default deny catch-all at top of `firestore.rules`.
- Zero `request.resource` usage inside `read` or `delete`.
- All list rules enforce identity/role directly on server.
- Every `allow update` starts with its `isValid[Entity](incoming())` helper.
- Every string check enforces `.size()` bounds.
- ESLint (`@firebase/eslint-plugin-security-rules`) passes cleanly.
