# TA2MA Security Specification: Firebase Rules TDD

## 1. Data Invariants

1. **Subscribers collection (`/subscribers/{subscriberId}`)**:
   - Any visitor can write (create) a subscription, but must provide a valid email matching standard patterns, a `subscribedAt` timestamp equal to the request server time, and limit email length to 128 characters.
   - Reading/Listing is restricted. A user can only read their own subscription document if the document ID matches their authenticated user ID, or if the email in the document matches their authenticated verified email.

2. **Swarm Tasks collection (`/swarm_tasks/{taskId}`)**:
   - Only authenticated and verified users can create or modify tasks.
   - The task's `creatorId` must strictly equal `request.auth.uid`.
   - The task's `createdAt` must strictly equal `request.time`.
   - Tasks must have an initial `status` of `"pending"`.
   - No user can modify a task's `creatorId` or `createdAt` after creation (immutability).
   - Once a task is in a terminal state (`"completed"` or `"failed"`), it cannot be updated further.
   - When updating, users can only modify status, difficulty, description, or title, and updates must be validated.

3. **Network Nodes collection (`/network_nodes/{nodeId}`)**:
   - Only authenticated and verified users can create, read, update, or delete nodes.
   - The node's `ownerId` must strictly equal `request.auth.uid`.
   - The node's `createdAt` must strictly equal `request.time`.
   - The `load` field must be a number between 0 and 100.
   - Immutability of `ownerId` and `createdAt` during updates.

4. **Demo Requests collection (`/demo_requests/{requestId}`)**:
   - Visitors can submit a demo request (`create` only) with strict schema validation (`fullName`, `email`, `company`, bounded `interests` array, optional `phone` and `message`) and `createdAt == request.time`.
   - Reading, listing, updating, and deleting are completely blocked from clients (`false`) to preserve PII isolation.

---

## 2. The "Dirty Dozen" Payloads (Attack Payloads)

Here are the 12 attack payloads designed to violate system safety, all of which must return `PERMISSION_DENIED`.

### Attack 1: Identity Spoofing (Tasks)
- **Attempt**: Create a task with a `creatorId` belonging to another user.
- **Payload**: `{ "title": "Malicious Task", "description": "Spoof owner", "status": "pending", "difficulty": "low", "creatorId": "victim_user_123", "createdAt": "request.time" }`
- **Expectation**: `PERMISSION_DENIED`

### Attack 2: Timestamp Forgery (Tasks)
- **Attempt**: Create a task with a manually set past/future timestamp.
- **Payload**: `{ "title": "Forged Time", "description": "Fake date", "status": "pending", "difficulty": "low", "creatorId": "attacker_uid", "createdAt": "2020-01-01T00:00:00Z" }`
- **Expectation**: `PERMISSION_DENIED`

### Attack 3: Invalid Initial State (Tasks)
- **Attempt**: Create a task that is pre-marked as `"completed"` or `"failed"` to bypass execution logs.
- **Payload**: `{ "title": "Pre-completed", "description": "Skip steps", "status": "completed", "difficulty": "low", "creatorId": "attacker_uid", "createdAt": "request.time" }`
- **Expectation**: `PERMISSION_DENIED`

### Attack 4: Missing Required Field (Tasks)
- **Attempt**: Write a task omitting the required `difficulty` property.
- **Payload**: `{ "title": "No Difficulty", "description": "Missing schema keys", "status": "pending", "creatorId": "attacker_uid", "createdAt": "request.time" }`
- **Expectation**: `PERMISSION_DENIED`

### Attack 5: Shadow Update / Ghost Fields (Tasks)
- **Attempt**: Inject a malicious field `"isRootAdmin": true` on update.
- **Payload**: `{ "title": "Update Task", "description": "Try injecting a ghost field", "status": "processing", "difficulty": "low", "creatorId": "attacker_uid", "createdAt": "request.time", "isRootAdmin": true }`
- **Expectation**: `PERMISSION_DENIED` (due to `affectedKeys().hasOnly()`)

### Attack 6: Bypass Terminal State Lock (Tasks)
- **Attempt**: Modify a completed task back to "pending" to force-trigger AI computations.
- **Existing Document**: `{ "status": "completed", "creatorId": "attacker_uid", "createdAt": "..." }`
- **Update Payload**: `{ "status": "pending", "updatedAt": "request.time" }`
- **Expectation**: `PERMISSION_DENIED`

### Attack 7: ID Poisoning (Tasks)
- **Attempt**: Register a task with a massive 10KB string as the Document ID to induce denial-of-wallet or indexing issues.
- **Target Path**: `/swarm_tasks/MALICIOUS_RECURSIVE_LONG_ID_...[10KB]`
- **Expectation**: `PERMISSION_DENIED` (due to `isValidId()` string length boundary checks)

### Attack 8: Resource Poisoning (Nodes)
- **Attempt**: Set the node's CPU load to `-50` or `150` percent.
- **Payload**: `{ "name": "Edge Node 1", "status": "online", "load": 150, "ownerId": "attacker_uid", "createdAt": "request.time" }`
- **Expectation**: `PERMISSION_DENIED`

### Attack 9: Subscriber Email Spoofing
- **Attempt**: Submit a newsletter subscription with an email string exceeding 1000 characters.
- **Payload**: `{ "email": "a".repeat(1001) + "@gmail.com", "subscribedAt": "request.time" }`
- **Expectation**: `PERMISSION_DENIED`

### Attack 10: Anonymous Write to Core Systems
- **Attempt**: Create a network node as an unauthenticated visitor.
- **Auth State**: `null` (Anonymous)
- **Payload**: `{ "name": "Ghost Node", "status": "online", "load": 10, "ownerId": "some_uid", "createdAt": "request.time" }`
- **Expectation**: `PERMISSION_DENIED`

### Attack 11: Immutable Field Alteration (Nodes)
- **Attempt**: Overwrite the `createdAt` timestamp of a registered node.
- **Existing Document**: `{ "name": "Node A", "status": "online", "load": 10, "ownerId": "attacker_uid", "createdAt": "timestampA" }`
- **Update Payload**: `{ "createdAt": "timestampB", "name": "Node A", "status": "online", "load": 15 }`
- **Expectation**: `PERMISSION_DENIED`

### Attack 12: List Scraping Without User Bounds
- **Attempt**: Perform a blanket list query on `/swarm_tasks` without filtering by owner ID.
- **Query**: `db.collection('swarm_tasks').get()` (No `where('creatorId', '==', uid)` clause)
- **Expectation**: `PERMISSION_DENIED` (because rule list operations require `resource.data.creatorId == request.auth.uid`)

---

## 3. Test Runner Design (`firestore.rules.test.ts`)

A test runner can be implemented using the `@firebase/rules-unit-testing` suite to mock these operations.
For this deployment, we enforce these mathematical guarantees statically in our `firestore.rules` file and secure our client queries.
