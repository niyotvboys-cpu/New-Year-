# Security Specification — Happy New Year 2027 (Emmi Wee)

## 1. Data Invariants
1. **Strict Document Schema**: Every `/wishes/{wishId}` document must contain strictly `['senderName', 'message', 'ownerId', 'views', 'createdAt']` with no extra shadow fields.
2. **Sender & Message Bounds**: `senderName` must be a string of length `2..40`; `message` must be a string of length `10..320`.
3. **Identity & Ownership Integrity**:
   - If authenticated (`request.auth != null`), `ownerId` on creation MUST equal `request.auth.uid` (requires verified email).
   - If unauthenticated (guest wish creation), `ownerId` MUST be `'guest'`. Guests cannot spoof another user's `ownerId`.
4. **Immutable Wish Content**: Once created, `senderName`, `message`, `ownerId`, and `createdAt` are immutable. Only `views` may be incremented by `+1` on valid view updates, or the authenticated owner can delete their own wish.
5. **No Blanket List Scraping**: Public `list` queries over `/wishes` are strictly forbidden; `list` is allowed ONLY for authenticated, email-verified users querying their own wishes (`resource.data.ownerId == request.auth.uid`). Single-document `get` by valid `wishId` allows shareable link recipients to view the specific wish they were sent.
6. **Temporal Integrity**: `createdAt` on create MUST equal `request.time`.
7. **Path Variable Hardening**: All `{wishId}` and `{userId}` path variables must satisfy `isValidId(id)` (`^[a-zA-Z0-9_-]{3,128}$`).
8. **PII Isolation**: Private user data lives in `/users/{userId}/private/{docId}` and is readable/writable ONLY by `request.auth.uid == userId` with verified email.

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Return PERMISSION_DENIED)
1. **Shadow Field Injection on Create**: `{ senderName: "Sam", message: "Happy New Year 2027!", ownerId: "guest", views: 0, createdAt: serverTimestamp(), isAdmin: true }` -> Rejected by `hasOnly`.
2. **Missing Required Field on Create**: `{ senderName: "Sam", ownerId: "guest", views: 0, createdAt: serverTimestamp() }` -> Rejected by `hasAll`.
3. **Guest Spoofing Authenticated UID**: Unauthenticated request setting `ownerId: "user_123"` -> Rejected (`ownerId == 'guest'` required when unauthenticated).
4. **Authenticated User Spoofing Another UID**: Signed-in user `uidA` setting `ownerId: "uidB"` -> Rejected (`ownerId == request.auth.uid`).
5. **Client-Forged Timestamp**: Setting `createdAt` to a past/future client timestamp instead of `request.time` -> Rejected.
6. **Oversized `senderName` (Resource Poisoning)**: `senderName` of length 500 chars -> Rejected by `size() <= 40`.
7. **Oversized `message` (Denial of Wallet)**: `message` of length 50,000 chars -> Rejected by `size() <= 320`.
8. **Invalid Document ID Path Poisoning**: Creating `/wishes/a$b!c` or a 500-char doc ID -> Rejected by `isValidId(wishId)`.
9. **Non-Zero Initial Views**: Creating a wish with `views: 9999` -> Rejected (`views == 0` required on create).
10. **Tampering with `senderName` / `message` on Update**: Updating `message` or `senderName` after creation -> Rejected (`affectedKeys().hasOnly(['views'])` + immutability check).
11. **Unauthenticated Collection Scrape (`list` on `/wishes`)**: Calling `getDocs(collection(db, 'wishes'))` without `ownerId == request.auth.uid` -> Rejected by `allow list`.
12. **Cross-User Private Profile Read**: User `uidA` reading `/users/uidB/private/info` -> Rejected (`request.auth.uid == userId`).
