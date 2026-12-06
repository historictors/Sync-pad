Design a responsive web app called "SYNCPAD", a realtime collaborative document editor, in a NEO-BRUTALISM style. Generate ALL screens below in one project with one consistent design system. Brand voice: friendly, bold, a bit playful. Tagline: "WRITE TOGETHER. LIVE." Sample users: Arjun, Priya, Rahul, Sneha. Sample documents: "Project Report Draft", "Meeting Notes", "Hackathon Plan", "Study Guide: DBMS", "Team Ideas".

DESIGN SYSTEM (apply everywhere)
- Background: warm cream #FFFBEA. Text: pure black #000.
- Every card, button, input, badge, modal, avatar and the editor sheet has a 3px solid black border.
- Hard offset shadows with NO blur: 6px 6px 0 #000 on cards and the editor sheet, 4px 4px 0 #000 on buttons and inputs. Buttons move 2px down-right on hover with a smaller shadow.
- Flat saturated colors only, no gradients: yellow #FFDE59 (primary buttons), blue #4D96FF (info, Editor badge), pink #FF90E8 (accent), green #6BCB77 (success, saved, online dot), red #FF6B6B (danger, errors), lavender #C9B6FF (Viewer badge), orange #FFA94D (Owner badge, saving).
- Square corners (4px max). Bold uppercase Space Grotesk or Archivo for headings, labels and buttons; clean sans-serif body, 16px minimum. The document itself uses a readable serif or sans body on a white sheet.
- Navbar: white with a thick black bottom border, the SYNCPAD wordmark on a yellow block, a user name chip and a red Logout button.
- Avatars: round or square colored blocks with a 3px border and the user's initial; overlapping stack for presence.
- Fully responsive. Readability first. No clutter around the editor.

SCREENS

1. LOGIN: split layout. Left yellow panel with a huge "SYNCPAD" wordmark, tagline "WRITE TOGETHER. LIVE.", and an illustration made of chunky bordered shapes: two overlapping document sheets with colored cursors and avatars. Right white card: "LOGIN", Email, Password with show/hide, yellow LOGIN button, a red error box example, link "New here? Register".

2. REGISTER: centered card "CREATE ACCOUNT" with Name, Email, Password, yellow CREATE ACCOUNT button, red inline validation on two fields, link "Already have an account? Login".

3. DASHBOARD: navbar, heading "YOUR DOCUMENTS", a large yellow "+ NEW DOCUMENT" button, a search input, two tabs "MY DOCUMENTS" and "SHARED WITH ME" (active tab filled yellow). Grid of 6 document cards: each with a small page-preview block, title, "Owner: Priya", "Edited 2 hours ago", a role badge (Owner orange, Editor blue, Viewer lavender), a collaborator count chip, and for owned cards a red trash icon button. Include an empty state "NO DOCUMENTS YET" with a button "CREATE YOUR FIRST DOCUMENT", and a "NEW DOCUMENT" modal (title input, CANCEL and yellow CREATE buttons).

4. EDITOR (owner view): top bar with a back arrow "DASHBOARD", an editable title input in a bordered box ("Project Report Draft"), a save-status chip ("ALL CHANGES SAVED" green, with the "SAVING..." orange version as a small inset), an overlapping avatar stack of 3 online users with a green dot and tooltip, and a blue "SHARE" button. Below: a toolbar in a bordered bar (Heading dropdown, Bold, Italic, Underline, Strike, Numbered list, Bullet list, Quote, Code block, Link, Clear formatting) with square bordered icon buttons, the active one filled yellow. Below the toolbar a large white bordered sheet with a hard shadow containing realistic sample text with a heading, a paragraph, a bullet list and a quote.

5. EDITOR (viewer, read-only): same layout but with a full-width pink bordered banner "VIEW ONLY: You can read this document but not edit it", a greyed toolbar, no Share button, a lavender "VIEWER" badge, and the title as plain text. Also an inset "RECONNECTING..." orange chip variant for lost connection.

6. SHARE MODAL: bordered white modal "SHARE DOCUMENT" with an email input, a role dropdown (Editor, Viewer) and a yellow "ADD" button; a red error example "No user found with this email"; below, a list "PEOPLE WITH ACCESS": the owner row with an Owner badge, and 3 collaborator rows each with an avatar, name, email, a role dropdown and a red remove button; a DONE button.

7. CONFIRM DELETE: bordered modal "Delete this document? This removes it for everyone and cannot be undone." with CANCEL and a red DELETE button.

8. SHARED COMPONENTS BOARD: toasts (green success, red error), a "Loading..." box, empty states, a 404 screen "PAGE NOT FOUND" with a button back to the dashboard, the three role badges, and the avatar stack in different sizes.