# SyncPad: Project Specification

SyncPad is a realtime collaborative document editor built with the MERN stack plus Socket.IO. Users create rich-text documents, share them with other registered users as Editor or Viewer, and edit together live.

This is a WORKING DEMO, not a production system. Keep the code simple and beginner-friendly.

## 1. Rules for the whole project (these take priority)

1. Demo only. Basic validation only (required fields, correct formats). No advanced security, no automated tests, no performance optimization.
2. Do not add any feature that is not listed here. NOT included: live cursors, comments, version history, offline mode, file or image upload, export (PDF or Word), email invitations, share-by-link, folders, templates, notifications.
3. Put logic directly in controllers. No services/, hooks/ or utils/ folders unless truly needed. One simple error-handling middleware. No pagination, no rate limiting, no skeleton loaders (a simple "Loading..." text is fine).
4. Folders: client/ (React), server/ (Express and Socket.IO), design/ (Stitch export). Follow the neo-brutalism design in /design.
5. Authentication: one POST /api/auth/login. JWT stored in localStorage and sent as "Authorization: Bearer <token>" for REST, and in the Socket.IO handshake auth for sockets. No cookies. Lowercase and trim emails.
6. Real-time sync uses Socket.IO and the Quill editor with Delta changes. Do NOT add Yjs, CRDT or operational transform libraries.
7. Working method: implement only what is asked in each prompt, then stop and explain how to test it.

## 2. Roles

There is no global admin. Roles exist per document:
- Owner: the creator. Can edit, rename, share, change roles, remove collaborators and delete the document.
- Editor: can edit the content and rename the title. Cannot share or delete.
- Viewer: read-only. Sees live changes but cannot edit.

## 3. Pages

Login, Register, Dashboard, Editor, 404.

## 4. Features

### Auth
Register (name, email, password min 6), login, logout. A logged-out user is redirected to login.

### Dashboard
- Two tabs: "My Documents" and "Shared with me".
- Search by title.
- Document cards: title, owner name, last edited time, role badge (Owner, Editor, Viewer), number of collaborators. Click opens the editor.
- "New Document" button asks for a title (default "Untitled Document") and opens the editor.
- Owner can delete a document with a confirm dialog.
- Empty states for each tab.

### Editor
- Quill rich-text editor with toolbar: headings, bold, italic, underline, strike, ordered and bullet lists, blockquote, code block, link, clear formatting.
- Editable title at the top (owner and editors).
- Live sync: changes from other users appear instantly for everyone in the same document.
- Presence: avatars of the people currently online in this document (initial letter and colour, tooltip with name). Same user in two tabs counts once.
- Save indicator: "Saving..." then "All changes saved". Content is auto-saved shortly after the user stops typing.
- Connection status: shows "Reconnecting..." if the socket drops.
- Viewers see a "VIEW ONLY" banner and the editor is disabled.
- Share button (owner only): modal to add a collaborator by email with a role, see the list of collaborators, change a role, and remove a collaborator.

## 5. MongoDB collections

### User
name, email (unique, lowercase, trimmed), password (bcrypt hash, never returned), timestamps.

### Document
title (default "Untitled Document"), content (Quill Delta object, default { ops: [] }), owner (ref User), collaborators[] ({ user (ref User), role: "editor" | "viewer" }), timestamps.

## 6. REST API

Auth
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/me

Documents (all require login)
GET    /api/documents          (?type=mine|shared, ?search=; returns list WITHOUT content)
POST   /api/documents          ({ title })
GET    /api/documents/:id      (metadata: title, owner, collaborators with names and emails, the caller's role; no content needed)
PUT    /api/documents/:id      ({ title }; owner or editor)
DELETE /api/documents/:id      (owner only)
POST   /api/documents/:id/collaborators           ({ email, role }; owner only)
PUT    /api/documents/:id/collaborators/:userId   ({ role }; owner only)
DELETE /api/documents/:id/collaborators/:userId   (owner only)

## 7. Socket.IO events

The client connects with the JWT in the handshake auth. The server verifies it and rejects invalid tokens.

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

## 8. Business rules

1. Only the owner or a collaborator can read a document. Anyone else gets 403.
2. Only the owner can share, change roles, remove collaborators or delete.
3. Sharing: the email must belong to a registered user ("No user found with this email"). You cannot share with yourself or with someone who already has access ("Already shared with this user"). Role must be "editor" or "viewer".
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

client/.env:
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000

.env must be in .gitignore.

## 11. Tech stack

Frontend: React with Vite, JavaScript, Tailwind CSS v4 (with the @tailwindcss/vite plugin), React Router DOM, Axios, Lucide React, Sonner or react-hot-toast, socket.io-client, quill (use Quill directly with useRef and useEffect, NOT react-quill).
Backend: Node.js, Express, MongoDB, Mongoose, Socket.IO, JWT, bcrypt, dotenv, cors.

## 12. Build order

1. Convert the Stitch design to React using sample data.
2. Build the backend (REST and Socket.IO).
3. Connect the frontend to the backend and remove sample data.
4. Test with two browsers, write the README, push to GitHub.