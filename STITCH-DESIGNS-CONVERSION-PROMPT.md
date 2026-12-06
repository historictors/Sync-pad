Act as a senior React developer. The "design" folder contains a neo-brutalism UI exported from Google Stitch for a collaborative document editor called SyncPad. Convert it into a React frontend in a new "client" directory. Do NOT create or change a "server" directory in this step. Read PROJECT_SPEC.md first and follow its rules (demo only, no extra features).

TECH
React with Vite, JavaScript (not TypeScript), Tailwind CSS v4 with the @tailwindcss/vite plugin, React Router DOM, Axios, Lucide React icons, Sonner or react-hot-toast for toasts, and quill (use Quill directly with useRef and useEffect, NOT react-quill). Do not install socket.io-client yet. No other libraries. No Redux.

DESIGN FIDELITY
- Inspect every file in /design first and list the screens you find. If /design contains only screenshots, recreate each screen faithfully.
- Follow the design closely: colors, 3px black borders, hard offset shadows with no blur, typography, spacing and layouts.
- Put the design tokens (colors, border width, shadow values, fonts) into the Tailwind theme/CSS variables. Do not copy inline styles or CDN scripts from the export. Load fonts the proper Vite way.
- Style the Quill "snow" theme (toolbar and editor area) to match the neo-brutalism design: bordered toolbar buttons, a yellow active state, a white bordered sheet with a hard shadow.

REUSABLE COMPONENTS (build first)
Button (yellow primary, white secondary, blue, danger red; disabled state), Input, Select, Modal, ConfirmDialog, RoleBadge (Owner orange, Editor blue, Viewer lavender), Avatar (initial and color), AvatarStack, DocCard, Navbar, Loader ("Loading..."), EmptyState, SaveStatus (Saving, Saved), ConnectionStatus, ShareModal.

FOLDER STRUCTURE
client/src/
  components/, context/, services/, data/sampleData.js (temporary)
  pages/ (auth/Login.jsx, auth/Register.jsx, Dashboard.jsx, Editor.jsx, NotFound.jsx)
  App.jsx, main.jsx

ROUTES
/login, /register, / (Dashboard), /doc/:id (Editor), * → NotFound

FOR NOW (temporary, replaced in the integration step)
- Use mock data from data/sampleData.js: a mock logged-in user, 8 documents (some owned, some shared with Editor or Viewer role), and a mock collaborator list.
- Add a small temporary "role switcher" (Owner / Editor / Viewer) on the Editor page so every state can be viewed. Mark it with a TODO comment to remove later.
- Dashboard: the two tabs, search by title, New Document modal (adds to the mock list and opens the editor), and a delete confirm for owned documents.
- Editor: a working Quill editor with the full toolbar, editable title, a fake SaveStatus that shows "Saving..." then "Saved" shortly after typing, a mock AvatarStack of online users, the viewer read-only mode (quill.disable() plus banner), and the Share modal working on mock data (add, change role, remove).
- No real-time sync yet.

QUALITY RULES
- Responsive on desktop, tablet and mobile (toolbar wraps or scrolls on small screens). Every button must do something. Keep the code simple and beginner-friendly. Do not delete anything in /design.

WORKING METHOD
1. Inspect /design and map the screens to the routes.
2. Set up Tailwind v4 and the theme tokens.
3. Build the components, then the pages.
4. Run the dev server, open every route, and fix every compile error, runtime error and console warning.
5. Give me the install and run commands, the local URL, and a list of screens missing from the design that you had to create.