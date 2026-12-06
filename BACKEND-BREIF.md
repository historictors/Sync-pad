# SyncPad: Backend Brief

Act as a senior MERN developer. Build ONLY the backend in a "server" directory. The React frontend exists in "client"; do not change it in this step. Read PROJECT_SPEC.md first and follow its rules. This brief takes priority where they differ.

This is a working demo, not a production system. Keep the code simple and beginner-friendly. Put logic directly in controllers. Do not add features that are not listed (no live cursors, comments, version history, Yjs, CRDT or OT libraries). Skip automated tests, rate limiting, pagination and advanced security.

## Tech
Node.js, Express, MongoDB with Mongoose, Socket.IO, JWT, bcrypt, dotenv, cors. JavaScript only.

## Folder structure
server/
  config/db.js
  controllers/ (auth, document)
  middleware/ (auth.js with protect, errorHandler.js)
  models/ (User, Document)
  routes/ (auth, document)
  socket/documentSocket.js
  app.js (Express app, routes, middleware)
  server.js (creates the HTTP server, attaches Socket.IO, connects to the database, listens)
  package.json, .env.example

## Models
1. User: name, email (unique, lowercase, trimmed), password (bcrypt hashed, never returned), timestamps.
2. Document: title (default "Untitled Document", trimmed, max 100), content (Object, the Quill Delta, default { ops: [] }; make sure an empty object or Delta is stored correctly, for example set minimize: false on the schema), owner (ref User), collaborators[] ({ user (ref User), role: "editor" | "viewer" }), timestamps.

## Authentication
- JWT in the Authorization Bearer header (no cookies), expires in 7 days, payload has the user id.
- protect middleware verifies the token and loads the user.
- A helper getRole(document, userId) returns "owner", "editor", "viewer" or null. Reuse it in both REST controllers and the socket handler.

## Responses
Success: { success: true, message, data }. Error: { success: false, message }.
One error-handling middleware that converts Mongoose validation errors, duplicate key errors (say "Email already registered") and invalid ObjectId errors into clear messages with the right status codes.

## REST endpoints

Auth
POST /api/auth/register  (name, email, password min 6; returns { token, user })
POST /api/auth/login  (returns { token, user })
GET  /api/auth/me

Documents (all use protect)
GET /api/documents  (?type=mine returns documents the user owns; ?type=shared returns documents where the user is a collaborator; ?search= by title, case-insensitive; sorted by updatedAt descending; each item has _id, title, updatedAt, owner { _id, name }, collaboratorCount, and role. Do NOT include content.)
POST /api/documents  (title optional, default "Untitled Document"; creates it with the caller as owner; returns the document)
GET /api/documents/:id  (owner or collaborator only, else 403; returns title, owner { _id, name, email }, collaborators with populated user { _id, name, email } and role, and the caller's role. No content.)
PUT /api/documents/:id  (body: { title }; owner or editor only; title required, max 100)
DELETE /api/documents/:id  (owner only)
POST /api/documents/:id/collaborators  (owner only; body: { email, role }; find the user by lowercase email, else "No user found with this email"; reject sharing with yourself ("You already own this document") and users who already have access ("Already shared with this user"); role must be editor or viewer)
PUT /api/documents/:id/collaborators/:userId  (owner only; body: { role })
DELETE /api/documents/:id/collaborators/:userId  (owner only)
Return the updated collaborator list from the three collaborator endpoints.

## Socket.IO (in socket/documentSocket.js)
- CORS origin is CLIENT_URL.
- Authentication middleware (io.use): read the token from socket.handshake.auth.token, verify it, load the user, store user id and name on the socket. Reject with an error when invalid.
- Event "join-document" (docId, callback): load the document; compute the role with getRole; if there is no access, call callback({ ok: false, message: "No access" }). Otherwise leave any previous document room, join the room "doc:<docId>", store docId and role on the socket, call callback({ ok: true, title, content, role }), and broadcast the presence list to the room.
- Event "send-changes" (delta): ignore unless the socket's role is owner or editor; broadcast "receive-changes" with the delta to the OTHER sockets in the room (socket.to(room)).
- Event "save-document" (content): owner or editor only; update the document's content in MongoDB with findByIdAndUpdate (this also updates updatedAt).
- Event "title-change" (title): owner or editor only; trim, validate (non-empty, max 100), save, and broadcast "title-updated" to the OTHER sockets in the room.
- Event "leave-document" and "disconnect": remove the socket from the room and broadcast the presence list.
- Presence: build the list from the sockets currently in the room, unique by userId, as an array of { userId, name }. Emit "presence" to the whole room (io.to(room)) whenever someone joins or leaves.
- Never trust the client for the role. Use the role computed on the server when the socket joined.

## Environment
.env.example with placeholders only:
PORT=5000
MONGO_URI=
JWT_SECRET=
CLIENT_URL=http://localhost:5173
Never hardcode secrets. .env must be in .gitignore. CORS for Express allows CLIENT_URL.

## Scripts
"start": "node server.js", "dev": "nodemon server.js" (nodemon as a dev dependency). No seed script is needed.

## What you must verify (test with a small Node script using socket.io-client, or the equivalent, plus curl or fetch for REST)
- Register, login, GET /api/auth/me.
- Duplicate email on registration is rejected.
- Create a document, list it under type=mine, rename it, delete it.
- A user who is not the owner or a collaborator gets 403 on GET /api/documents/:id and cannot join the socket room.
- Sharing: share with an unknown email (error), with yourself (error), twice (error), and successfully as editor and as viewer. The shared user sees the document under type=shared with the right role. Change the role and remove the collaborator.
- A viewer and an editor cannot share, change roles or delete (403).
- Socket: two clients join the same document; an edit from client A arrives at client B; presence shows both users; presence updates when one leaves; the same user connected twice shows once.
- A viewer's "send-changes", "save-document" and "title-change" are rejected and do not reach other clients or the database.
- "save-document" persists, and a new "join-document" returns the saved content.
- An invalid or missing socket token is rejected.

## Working method
1. Inspect the project first. Do NOT touch the client.
2. Install dependencies, create the files, and start the server.
3. Test everything above yourself and fix every failure.
4. At the end, tell me exactly which values I must put in server/.env, the commands to run, and show the actual request, response and socket output of each test.