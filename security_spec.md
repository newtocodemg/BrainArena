# Firebase Security Specification

## Data Invariants
- A `Score` must be tied to the authenticated user's UID (`userId == request.auth.uid`).
- `stars` must be between 1 and 3.
- `time` must be a positive number.
- `timestamp` must match `request.time`.
- `levelId` must be a valid level number.

## The Dirty Dozen Payloads (Target: `/scores/{scoreId}`)
1. **Identity Theft**: `{"userId": "attacking_user", "levelId": 1, ...}` where `attacking_user != auth.uid`.
2. **Time Manipulation**: `{"time": -100, ...}`.
3. **Star Padding**: `{"stars": 5, ...}`.
4. **Time Spoofing**: `{"timestamp": "2030-01-01T00:00:00Z"}`.
5. **Unauthorized Deletion**: Deleting a score doc where `existing().userId != auth.uid`.
6. **Unauthorized Update**: Changing someone else's score.
7. **Phantom Level**: `{"levelId": 999, ...}` (though we might not strictly block this if levels expand, but good to check types).
8. **Resource Exhaustion**: Sending a payload with a 1MB `username` string.
9. **Shadow Fields**: `{"userId": "...", "isAdmin": true, ...}`.
10. **Blanket Read Attack**: Attempting to list all scores without filtering (if we restricted reads, but leaderboards are usually public).
11. **Impersonation**: Creating a score for a user who hasn't logged in.
12. **Double Write**: Writing the same score twice (idempotency is handled by Firestore doc IDs usually).

## Test Runner (Simplified logic)
- `PERMISSION_DENIED` if `request.auth.uid != request.resource.data.userId`.
- `PERMISSION_DENIED` if `request.resource.data.stars < 1 || request.resource.data.stars > 3`.
- `PERMISSION_DENIED` if `request.resource.data.timestamp != request.time`.
