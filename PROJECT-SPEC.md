# SyncPad: Project Specification

SyncPad is a realtime collaborative document editor built with the MERN stack plus Socket.IO. Users register with email OTP verification, create rich-text documents, share them by email invite or share link as Editor or Viewer, get notifications, and edit together live.

This is a WORKING DEMO, not a production system. Keep the code simple and beginner-friendly.

## 1. Rules for the whole project (these take priority)

1. Demo only. Basic validation only (required fields, correct formats). No advanced security, no automated tests, no performance optimization.
2. Do not add any feature that is not listed here. NOT included: comments, offline mode, file or image upload, folders, templates, SMS or push notifications, social login, password reset.
3. Put logic directly in controllers. No services/, hooks/ or utils/ folders unless truly needed. One simple error-handling middleware. No pagination, no rate limiting, no skeleton loaders (a simple "Loading..." text is fine).
4. Folders: client/ (React), server/ (Express and Socket.IO), design/ (Stitch export). Follow the neo-brutalism design in /design.
5. Authentication: one POST /api/auth/login. JWT stored in localStorage and sent as "Authorization: Bearer <token>" for REST, and in the Socket.IO handshake auth for sockets. No cookies. Lowercase and trim emails. Email must be verified by OTP before login (see section 13).
6. Real-time sync uses Socket.IO and the Quill editor with Delta changes. Do NOT add Yjs, CRDT or operational transform libraries.
7. Working method: implement only what is asked in each prompt, then stop and explain how to test it.

## 2. Roles

There is no global admin. Roles exist per document:
- Owner: the creator. Can edit, rename, share, change roles, remove collaborators, manage invites and share links, and delete the document.
- Editor: can edit the content and rename the title. Cannot share or delete.
- Viewer: read-only. Sees live changes but cannot edit.

## 3. Pages

Login, Register, Verify Email, Dashboard, Editor, Join via Link, 404.

## 4. Features

### Auth
Register (name, email, password min 6), email OTP verification, login, logout. A logged-out user is redirected to login and returns to the page they wanted afterwards.

### Dashboard
- Two tabs: "My Documents" and "Shared with me".
- Search by title.
- Document cards: title, owner name, last edited time, role badge (Owner, Editor, Viewer), number of collaborators. Click opens the editor.
- "New Document" button asks for a title (default "Untitled Document") and opens the editor.
- Owner can delete a document with a confirm dialog.
- Empty states for each tab.
- Navbar notification bell with unread count.

### Editor
- Quill rich-text editor with toolbar: headings, bold, italic, underline, strike, ordered and bullet lists, blockquote, code block, link, clear formatting.
- Editable title at the top (owner and editors).
- Live sync: changes from other users appear instantly for everyone in the same document.
- Presence: avatars of the people currently online in this document (initial letter and colour, tooltip with name). Same user in two tabs counts once.
- Save indicator: "Saving..." then "All changes saved". Content is auto-saved shortly after the user stops typing.
- Connection status: shows "Reconnecting..." if the socket drops.
- Viewers see a "VIEW ONLY" banner and the editor is disabled.
- Share button (owner only): modal with two tabs, "Invite by email" and "Share link" (see section 13).

## 5. MongoDB collections

### User
name, email (unique, lowercase, trimmed), password (bcrypt hash, never returned), isVerified (default false), otpHash, otpExpires, otpAttempts, otpSentAt, timestamps.

### Document
title (default "Untitled Document"), content (Quill Delta object, default { ops: [] }), owner (ref User), collaborators[] ({ user (ref User), role: "editor" | "viewer" }), shareLinks { viewer { token, enabled }, editor { token, enabled } }, timestamps.

### Invite
document (ref), email (lowercase), role ("editor" | "viewer"), invitedBy (ref User), createdAt. Unique on document + email.

### Notification
user (ref User), type ("shared" | "role-changed" | "joined"), message, document (ref), read (default false), createdAt.

## 6. REST API

Auth
POST /api/auth/register          (returns { email }, no token)
POST /api/auth/verify-otp        ({ email, otp }; returns { token, user })
POST /api/auth/resend-otp        ({ email })
POST /api/auth/login             (403 with code EMAIL_NOT_VERIFIED if not verified)
GET  /api/auth/me

Documents (all require login)
GET    /api/documents          (?type=mine|shared, ?search=; returns list WITHOUT content)
POST   /api/documents          ({ title })
POST   /api/documents/join/:token   (join through a share link; define before the /:id routes)
GET    /api/documents/:id      (metadata: title, owner, collaborators with names and emails, pending invites (owner only), the caller's role; no content)
PUT    /api/documents/:id      ({ title }; owner or editor)
DELETE /api/documents/:id      (owner only; also deletes its invites and notifications)
POST   /api/documents/:id/collaborators           ({ email, role }; owner only; adds the user or creates a pending invite)
PUT    /api/documents/:id/collaborators/:userId   ({ role }; owner only)
DELETE /api/documents/:id/collaborators/:userId   (owner only)
DELETE /api/documents/:id/invites/:inviteId       (owner only)
GET    /api/documents/:id/links                   (owner only)
POST   /api/documents/:id/links/:role             (owner only; enable or regenerate the viewer or editor link)
DELETE /api/documents/:id/links/:role             (owner only; disable the link)

Notifications (all require login)
GET /api/notifications          (latest 30 and the unread count)
PUT /api/notifications/:id/read
PUT /api/notifications/read-all

## 7. Socket.IO events

The client connects with the JWT in the handshake auth. The server verifies it and rejects invalid tokens. After connecting, the socket joins a personal room "user:<userId>".

Client to server:
- "join-document" (docId, with acknowledgement callback): the server checks the user is owner or collaborator, joins the room, and replies { ok, title, content, role } or { ok: false, message }.
- "send-changes" (delta): ignored unless the socket's role is owner or editor. Broadcast to the other sockets in the room.
- "save-document" (content): owner or editor only. Saves the full Delta to MongoDB.
- "title-change" (title): owner or editor only. Saves and broadcasts.
- "leave-document".

Server to client:
- "receive-changes" (delta)
- "title-updated" (title)
- "presence" (array of { userId, name }): sent to the whole room whenever someone joins or leaves, unique by userId.
- "notification" (notification object): sent to the room user:<userId>.

## 8. Business rules

1. Only the owner or a collaborator can read a document. Anyone else gets 403.
2. Only the owner can share, change roles, remove collaborators, manage invites and links, or delete.
3. Sharing by email: if the email belongs to a verified user, add them directly. If not, save a pending invite and email an invitation. You cannot share with yourself, with someone who already has access, or send a duplicate pending invite ("Already shared with this user"). Role must be "editor" or "viewer".
4. Viewer edits are rejected on the server, not just hidden in the UI.
5. Title: required, trimmed, max 100 characters.
6. The server decides the role when a socket joins. It does not trust the client.
7. Deleting a document removes it for everyone.
8. Known demo limitation: if two people type at the exact same spot at the same time, the copies can drift slightly. A refresh reloads the last saved version.

## 9. API response format

Success: { "success": true, "message": "...", "data": {} }
Error:   { "success": false, "message": "..." }

## 10. Environment variables

server/.env.example (placeholders only, never real secrets):
PORT=5000
MONGO_URI=
JWT_SECRET=
CLIENT_URL=http://localhost:5173
EMAIL_USER=
EMAIL_APP_PASSWORD=
EMAIL_FROM=

client/.env:
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000

.env must be in .gitignore. EMAIL_APP_PASSWORD is a Gmail App Password, never the normal Gmail password.

## 11. Tech stack

Frontend: React with Vite, JavaScript, Tailwind CSS v4 (with the @tailwindcss/vite plugin), React Router DOM, Axios, Lucide React, Sonner or react-hot-toast, socket.io-client, quill (use Quill directly with useRef and useEffect, NOT react-quill).
Backend: Node.js, Express, MongoDB, Mongoose, Socket.IO, JWT, bcrypt, dotenv, cors, nodemailer.

## 12. Build order

1. Convert the Stitch design to React using sample data.
2. Build the backend (REST and Socket.IO).
3. Connect the frontend to the backend and remove sample data.
4. Add the features in section 13: OTP, then invites and share links, then notifications.
5. Test with two browsers, write the README, push to GitHub.

## 13. Added features (these take priority over earlier sections)

### Email OTP verification
- Registering creates the user with isVerified false and emails a 6-digit OTP through Gmail (Nodemailer with an App Password).
- OTP rules: stored hashed (bcrypt), expires in 10 minutes, maximum 5 wrong attempts then a new OTP is required, resend allowed once every 60 seconds.
- POST /api/auth/register returns { email } and no token. POST /api/auth/verify-otp returns { token, user }. POST /api/auth/resend-otp. Login for an unverified user returns 403 with code EMAIL_NOT_VERIFIED.
- If EMAIL_USER is not set, the mailer prints the email to the server console instead (development convenience only).

### Sharing
- Invite by email: if the email belongs to a verified user, add them as editor or viewer, create a notification and send an email. If not, store a pending Invite and send an invitation email with a link to the register page. When that email verifies its account, all pending invites for it become collaborators automatically.
- Share links: each document can have a Viewer link and an Editor link. The owner can enable, disable and regenerate each one. Opening /join/:token while logged in adds the user as a collaborator with the link's role. Existing roles are never downgraded and the owner stays the owner. Disabled or regenerated tokens stop working.
- Only the owner manages invites and links.

### Notifications
- Created when: a document is shared with you, your role is changed, or someone joins your document through a link or an accepted invite (the owner is notified).
- Delivered live over Socket.IO to the personal room user:<userId>, and listed in a bell dropdown with an unread count.
- Email is sent for "shared with you" and for invitations only.

## 14. Editor extras (build only when asked, one at a time; these take priority over earlier sections)

### Print / PDF export
A "PRINT / PDF" button in the editor top bar for all roles. It calls window.print(). Print CSS shows only the document title and the content, hides the navbar, toolbar, avatars, banners and buttons, removes borders and shadows, and uses a white background with black text. No PDF library. The user picks "Save as PDF" in the browser print dialog.

### Word count, reading time, last edited by
A footer under the editor sheet showing word count, character count, reading time (words / 200, rounded up, minimum 1 minute) and "Last edited <relative time> by <name>". Counts update live from the editor text. Document gets a lastEditedBy field (ref User), set on "save-document". GET /api/documents/:id and the join-document acknowledgement return lastEditedBy (name) and updatedAt.

### Typing indicator
Client to server: "typing". Server to client: "user-typing" { userId, name }, sent to the other sockets in the room. The editor top bar shows "<name> is typing..." and hides it 2 seconds after the last event or when that user leaves. Viewers never send it.

### Version history
New collection Version: document (ref), content (Quill Delta), savedBy (ref User), createdAt.
- A version is created on "save-document" only if the last version is older than 5 minutes, or manually with a "Save version" button.
- Owner and editor can list the latest 20 versions and restore one. Restore first snapshots the current content, then replaces it and emits "document-restored" (new content) to everyone in the room.
- REST: GET /api/documents/:id/versions, POST /api/documents/:id/versions, POST /api/documents/:id/versions/:versionId/restore.
- Deleting a document deletes its versions.

### Live cursors
Socket.IO broadcast plus the quill-cursors package (no Yjs).
- Client to server: "cursor-change" { index, length } (or null), throttled to about 100 ms. Viewers may show their cursor, but are still read-only.
- Server to client: "cursor-update" { userId, name, index, length } to the other sockets in the room, and "cursor-remove" (userId) on leave or disconnect.
- Known limitation: cursor positions are plain indexes, so during simultaneous edits a remote cursor can be off by a character until the next move.