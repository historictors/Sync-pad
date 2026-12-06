# SyncPad

**Write Together. Live.**

SyncPad is a real-time collaborative rich-text document editor built with the MERN stack and Socket.IO, styled in a bold Neo-Brutalism UI. Registered users can create documents, share them with teammates as **Editor** or **Viewer**, and edit together live.

> This is a working demo project, focused on clarity and core real-time collaboration features.

---

## Features

- **Authentication**: Register, login, logout, and persistent JWT sessions (`localStorage` + `Authorization: Bearer <token>`).
- **Document Dashboard**:
  - Switch between **My Documents** and **Shared with me** tabs.
  - Debounced title search.
  - Create new documents (defaults to `"Untitled Document"`).
  - Delete owned documents with a confirmation dialog.
- **Rich-Text Editor (Quill)**:
  - Headings (`H1`, `H2`, `H3`, Normal), bold, italic, underline, strikethrough, ordered & bullet lists, blockquote, code block, links, and clear formatting.
  - Live editable title for **Owner** and **Editor**.
  - **Save Status**: Shows `SAVING...` while typing and `ALL CHANGES SAVED` after auto-save.
  - **Connection Status**: Displays `RECONNECTING...` when the socket drops and re-joins the room automatically on reconnect.
- **Live Presence**: Overlapping avatar stack showing users currently active in the document (deduplicated per user even across multiple tabs, with `"You"` tooltip for the current user).
- **Role-Based Sharing**:
  - **Owner**: Edit, rename, share, change collaborator roles, remove collaborators, and delete the document.
  - **Editor**: Edit content and rename title. Cannot share or delete.
  - **Viewer**: Read-only access with a `VIEW ONLY` banner, disabled toolbar/editor, and server-side rejection of any write events.

---

## Tech Stack

- **Frontend (`client/`)**: React 18, Vite, JavaScript, Tailwind CSS v4 (`@tailwindcss/vite`), React Router DOM, Axios, Lucide React, Sonner, Quill, `socket.io-client`.
- **Backend (`server/`)**: Node.js, Express, MongoDB, Mongoose, Socket.IO, JSON Web Tokens (`jsonwebtoken`), `bcrypt`, `dotenv`, `cors`.

---

## How Real-Time Sync Works

1. **Socket.IO Rooms**: When a user opens `/doc/:id`, the client connects to Socket.IO with their JWT in the handshake auth. The server verifies the user's role from MongoDB (`owner`, `editor`, or `viewer`), joins the socket to the room `doc:<docId>`, sends back the saved title and Quill content, and broadcasts the updated `presence` list to everyone in that room.
2. **Quill Deltas**: Whenever an Owner or Editor types (`source === "user"`), Quill generates a small **Delta** object describing only what changed (e.g., insert/delete/format). The client emits `send-changes` with that Delta, and the server forwards `receive-changes` to all *other* sockets in the room. Those clients apply it via `quill.updateContents(delta)` (with source `"api"` so it isn't re-sent).
3. **Auto-Save**: After typing pauses for ~1.5 seconds (and on unmount if there are unsaved edits), the client emits `save-document` with `quill.getContents()`, and the server persists the full Delta to MongoDB. Viewers are blocked in the UI and ignored on the server.

---

## Known Demo Limitation

Because SyncPad relays raw Quill Deltas directly without an Operational Transformation (OT) or CRDT library (such as Yjs), **if two users type at the exact same spot at the exact same time, their local copies can drift slightly**. Refreshing the browser reloads the latest saved version from MongoDB.

---

## Folder Structure

```text
SyncPad/
├── Design/                      # Stitch Neo-Brutalism design export
├── client/                      # React + Vite frontend
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── index.css
│       ├── main.jsx
│       ├── components/          # Reusable Neo-Brutalism UI components
│       ├── context/
│       │   └── AuthContext.jsx
│       ├── pages/
│       │   ├── auth/
│       │   │   ├── Login.jsx
│       │   │   └── Register.jsx
│       │   ├── Dashboard.jsx
│       │   ├── Editor.jsx
│       │   └── NotFound.jsx
│       └── services/
│           ├── api.js           # Axios instance + Bearer token interceptor
│           └── socket.js        # Socket.IO client helper
├── server/                      # Express + Socket.IO backend
│   ├── .env.example
│   ├── .gitignore
│   ├── app.js                   # Express app, CORS, routes, error handler
│   ├── server.js                # HTTP server, Socket.IO attach, DB connect
│   ├── package.json
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   └── documentController.js
│   ├── middleware/
│   │   ├── auth.js              # protect middleware + getRole helper
│   │   └── errorHandler.js
│   ├── models/
│   │   ├── Document.js
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── documentRoutes.js
│   └── socket/
│       └── documentSocket.js
├── PROJECT-SPEC.md
└── README.md
```

---

## Prerequisites

- **Node.js** `v20+` (required by Tailwind CSS v4 native bindings and React Router v7) and **npm**
- **MongoDB** (a local `mongod` instance or a MongoDB Atlas connection string)

---

## Setup

### 1. Server Setup

```bash
cd server
npm install
cp .env.example .env
```

Edit `server/.env` and fill in your values (never commit `.env`):

| Variable | Description | Example Placeholder |
| --- | --- | --- |
| `PORT` | Port the Express + Socket.IO server listens on | `5000` |
| `MONGO_URI` | MongoDB connection URI (local or Atlas) | `mongodb://127.0.0.1:27017/syncpad` |
| `JWT_SECRET` | Secret key used to sign and verify JWT tokens | `<your-random-secret>` |
| `CLIENT_URL` | Allowed frontend origin for Express & Socket.IO CORS | `http://localhost:5173` |

### 2. Client Setup

```bash
cd client
npm install
```

Create `client/.env` (if not already present):

| Variable | Description | Example Placeholder |
| --- | --- | --- |
| `VITE_API_URL` | Base URL for REST API requests | `http://localhost:5000/api` |
| `VITE_SOCKET_URL` | Base URL for the Socket.IO server | `http://localhost:5000` |

---

## Running Both Servers

Open two terminals from the project root:

**Terminal 1 — Backend (`server/`)**
```bash
cd server
npm run dev
```

**Terminal 2 — Frontend (`client/`)**
```bash
cd client
npm run dev
```

- Frontend URL: `http://localhost:5173`
- Backend API & Socket URL: `http://localhost:5000`

---

## Testing with Two Browser Windows

1. Open `http://localhost:5173` in a **normal browser window** and register **User A** (e.g., `Arjun`, `arjun@syncpad.io`).
2. Open `http://localhost:5173` in an **incognito/private window** and register **User B** (e.g., `Priya`, `priya@syncpad.io`).
3. In **Window A**, click **NEW DOCUMENT**, name it, type a couple of paragraphs, and wait ~1.5s to confirm `ALL CHANGES SAVED`.
4. Click **SHARE**, enter User B's email with role **Editor**, and click **ADD**.
5. In **Window B**, switch to the **SHARED WITH ME** tab and open the shared document.
6. Verify **presence avatars** appear in both windows, type in different paragraphs in both windows to see **live updates**, and rename the title to watch it sync across windows.
7. In **Window A**, change User B's role to **Viewer**. Reopen or refresh **Window B** to verify the pink **VIEW ONLY** banner appears and editing is blocked.
8. Refresh **Window A** to confirm saved content persists from MongoDB.
9. Remove User B from **Share** (Window B gets `"No access"` when reopening), test deleting the document as User A, and optionally open the document URL as a third logged-in user to confirm `"No access"`.

---

## API Endpoints & Socket Events

### REST API (`/api`)

**Auth**
- `POST /api/auth/register` — Register user (`name`, `email`, `password` min 6) → returns `{ token, user }`
- `POST /api/auth/login` — Login (`email`, `password`) → returns `{ token, user }`
- `GET /api/auth/me` — Get current authenticated user (protected)

**Documents** *(all require `Authorization: Bearer <token>`)*
- `GET /api/documents` — List documents (`?type=mine|shared`, `?search=`; excludes `content`)
- `POST /api/documents` — Create a document (`{ title? }`)
- `GET /api/documents/:id` — Get document metadata, owner, collaborators, and caller's role (no `content`)
- `PUT /api/documents/:id` — Rename document (`{ title }`; Owner or Editor)
- `DELETE /api/documents/:id` — Delete document (Owner only)
- `POST /api/documents/:id/collaborators` — Add collaborator (`{ email, role }`; Owner only)
- `PUT /api/documents/:id/collaborators/:userId` — Change collaborator role (`{ role }`; Owner only)
- `DELETE /api/documents/:id/collaborators/:userId` — Remove collaborator (Owner only)

### Socket.IO Events

*(Clients authenticate with `auth: { token }` in the Socket.IO handshake.)*

**Client → Server**
- `join-document` `(docId, callback)` — Verifies access, joins `doc:<docId>`, returns `{ ok, title, content, role }` (or `{ ok: false, message: "No access" }`), and broadcasts presence.
- `send-changes` `(delta)` — Broadcasts Quill Delta to other users in the room (Owner/Editor only).
- `save-document` `(content)` — Persists full Quill Delta to MongoDB (Owner/Editor only).
- `title-change` `(title)` — Validates, saves, and broadcasts updated title (Owner/Editor only).
- `leave-document` — Leaves the current document room and updates presence.

**Server → Client**
- `receive-changes` `(delta)` — Applies remote Quill Delta edits.
- `title-updated` `(title)` — Updates the document title in other clients.
- `presence` `(users)` — Array of `{ userId, name }` currently in the room (unique by `userId`).
