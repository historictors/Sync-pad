The backend in "server" is complete (see BACKEND_BRIEF.md for every endpoint, socket event and rule) and the React frontend in "client" uses sample data. Connect them. Read BACKEND_BRIEF.md, the server routes, controllers and socket/documentSocket.js first so request, response and event shapes match exactly. Install socket.io-client in the client.

SETUP
- Create one Axios instance (client/src/services/api.js) using VITE_API_URL. A request interceptor adds "Authorization: Bearer <token>" from localStorage. A response interceptor clears the token and redirects to /login on a 401.
- Create client/src/services/socket.js that creates the Socket.IO connection to VITE_SOCKET_URL with auth: { token } read from localStorage. Connect only when the user is logged in (for example when the Editor page mounts) and disconnect on logout.
- Create AuthContext: stores token and user, restores the session on refresh via GET /api/auth/me, provides login(), register() and logout(). Remove the temporary role switcher and mock user.
- ProtectedRoute: Dashboard and Editor need login (redirect to /login). Login and Register redirect to / when already logged in.

REPLACE ALL SAMPLE DATA with real API calls. Delete data/sampleData.js when done.

AUTH PAGES
- Login: POST /api/auth/login, store token and user, redirect to / (or to the document the user tried to open). Show API errors in the red error box.
- Register: POST /api/auth/register, log the user in, redirect to /. Show backend validation messages (duplicate email).

DASHBOARD
- GET /api/documents?type=mine and ?type=shared depending on the tab, with the search text (debounced about 400ms). Show Loader and EmptyState.
- "New Document": POST /api/documents with the title, then navigate to /doc/:id.
- Delete (owner only): ConfirmDialog, then DELETE /api/documents/:id and refresh. Show the backend error if it fails.
- Show the role badge from the API.

EDITOR (most important)
- On mount: connect the socket, emit "join-document" with the docId and an acknowledgement callback. If ok is false, show the message in a toast and redirect to /. If ok, set the title, set the role, and load the content into Quill with quill.setContents(content), then enable or disable Quill depending on the role (disabled for viewers, with the VIEW ONLY banner).
- Also call GET /api/documents/:id for the collaborators list (used by the Share modal) and the owner info.
- Create the Quill instance directly in a useEffect with a ref (guard against React StrictMode creating the editor twice, for example by clearing the container on cleanup). Toolbar: header (1, 2, 3, normal), bold, italic, underline, strike, ordered and bullet lists, blockquote, code-block, link, clean.
- Sending changes: use quill.on("text-change", (delta, oldDelta, source)); only when source === "user", emit "send-changes" with the delta. Viewers never emit.
- Receiving changes: on "receive-changes", call quill.updateContents(delta) (the source is "api", so it will not be re-emitted).
- Auto-save: after a user change, debounce about 1.5 seconds, then emit "save-document" with quill.getContents(). SaveStatus shows "Saving..." when a change is made and "All changes saved" after the save is emitted (viewers never save). Also emit a final save when leaving the page if there are unsaved changes (on unmount).
- Title: editable input for owner and editor; viewers see plain text. On blur or Enter (and a short debounce), emit "title-change" with the trimmed value; ignore an empty value by restoring the previous title. Listen for "title-updated" to update the title for others.
- Presence: listen to "presence" and show it in the AvatarStack (initial and a color derived from the userId; tooltip with the name; the current user marked as "You").
- Connection status: listen to the socket "disconnect", "connect_error" and "connect" events; show "Reconnecting..." while disconnected; after reconnecting, emit "join-document" again and reload the content from the acknowledgement (so the user is back in sync).
- On unmount: emit "leave-document", remove all socket listeners and disconnect (or keep a single shared socket, but never duplicate listeners).
- Share modal (owner only): add by email and role (POST /api/documents/:id/collaborators), change role (PUT), remove (DELETE). Update the list from the response and show backend errors ("No user found with this email", "Already shared with this user") in the modal's red error box. Non-owners do not see the Share button.

GENERAL
- Toasts for success and error messages from the API. Use the neo-brutalism Loader while loading and EmptyState for empty lists. Disable submit buttons while a request is running.
- Show dates like "Edited 2 hours ago" using a small helper (no date library).
- Keep the neo-brutalism design exactly as it is. Keep the code simple. Do NOT add anything outside PROJECT_SPEC.md.
- Do NOT change the backend unless you find a real bug. If you change anything in server/, tell me exactly what and why.

WORKING METHOD
1. Inspect the current client and server code.
2. Implement in this order: auth, dashboard, editor loading and saving, real-time sync and presence, sharing.
3. Run both servers and test with two different users in two browser sessions (a normal window and an incognito window). Fix all errors.
4. List what you tested and the actual outcome of each test, plus any backend bugs you fixed.