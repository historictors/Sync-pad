Design a responsive web app called "SYNCPAD", a realtime collaborative document editor, in a NEO-BRUTALISM style. Generate ALL screens below in one project with one consistent design system. Brand voice: friendly, bold, a bit playful. Tagline: "WRITE TOGETHER. LIVE." Sample users: Arjun, Priya, Rahul, Sneha. Sample documents: "Project Report Draft", "Meeting Notes", "Hackathon Plan", "Study Guide: DBMS", "Team Ideas".

DESIGN SYSTEM (apply everywhere)
- Background: warm cream #FFFBEA. Text: pure black #000.
- Every card, button, input, badge, modal, avatar and the editor sheet has a 3px solid black border.
- Hard offset shadows with NO blur: 6px 6px 0 #000 on cards and the editor sheet, 4px 4px 0 #000 on buttons and inputs. Buttons move 2px down-right on hover with a smaller shadow.
- Flat saturated colors only, no gradients: yellow #FFDE59 (primary buttons), blue #4D96FF (info, Editor badge), pink #FF90E8 (accent), green #6BCB77 (success, saved, online dot), red #FF6B6B (danger, errors, unread badge), lavender #C9B6FF (Viewer badge), orange #FFA94D (Owner badge, saving, pending).
- Square corners (4px max). Bold uppercase Space Grotesk or Archivo for headings, labels and buttons; clean sans-serif body, 16px minimum. The document itself uses a readable serif or sans body on a white sheet.
- Navbar (logged in): white with a thick black bottom border, the SYNCPAD wordmark on a yellow block, a notification bell icon with a red unread count badge, a user name chip and a red Logout button.
- Avatars: round or square colored blocks with a 3px border and the user's initial; overlapping stack for presence.
- Fully responsive. Readability first. No clutter around the editor.

SCREENS

1. LOGIN: split layout. Left yellow panel with a huge "SYNCPAD" wordmark, tagline "WRITE TOGETHER. LIVE.", and an illustration made of chunky bordered shapes: two overlapping document sheets with colored cursors and avatars. Right white card: "LOGIN", Email, Password with show/hide, yellow LOGIN button, a red error box example, link "New here? Register".

2. REGISTER: centered card "CREATE ACCOUNT" with Name, Email, Password, yellow "CREATE ACCOUNT" button, red inline validation on two fields, link "Already have an account? Login". Small note under the button: "We will email you a 6-digit code to verify your account."

3. VERIFY EMAIL: centered card "VERIFY YOUR EMAIL" with the text "We sent a 6-digit code to priya@gmail.com". Six large bordered square digit boxes, a yellow "VERIFY" button, a red error example "Wrong code. 3 attempts left", a "RESEND CODE" button with a countdown "Resend in 42s", and a small link "Use a different email".

4. DASHBOARD: navbar with the bell, heading "YOUR DOCUMENTS", a large yellow "+ NEW DOCUMENT" button, a search input, two tabs "MY DOCUMENTS" and "SHARED WITH ME" (active tab filled yellow). Grid of 6 document cards: each with a small page-preview block, title, "Owner: Priya", "Edited 2 hours ago", a role badge (Owner orange, Editor blue, Viewer lavender), a collaborator count chip, and for owned cards a red trash icon button. Include an empty state "NO DOCUMENTS YET" with a button "CREATE YOUR FIRST DOCUMENT", and a "NEW DOCUMENT" modal (title input, CANCEL and yellow CREATE buttons).

5. EDITOR (owner view): top bar with a back arrow "DASHBOARD", an editable title input in a bordered box ("Project Report Draft"), a save-status chip ("ALL CHANGES SAVED" green, with the "SAVING..." orange version as a small inset), an overlapping avatar stack of 3 online users with a green dot and tooltip, the notification bell, and a blue "SHARE" button. Below: a toolbar in a bordered bar (Heading dropdown, Bold, Italic, Underline, Strike, Numbered list, Bullet list, Quote, Code block, Link, Clear formatting) with square bordered icon buttons, the active one filled yellow. Below the toolbar a large white bordered sheet with a hard shadow containing realistic sample text with a heading, a paragraph, a bullet list and a quote.

6. EDITOR (viewer, read-only): same layout but with a full-width pink bordered banner "VIEW ONLY: You can read this document but not edit it", a greyed toolbar, no Share button, a lavender "VIEWER" badge, and the title as plain text. Also an inset "RECONNECTING..." orange chip variant for lost connection.

7. SHARE MODAL WITH TABS: bordered white modal "SHARE DOCUMENT" with two tabs, "INVITE BY EMAIL" and "SHARE LINK" (active tab filled yellow).
 - Invite tab: email input, role dropdown (Editor, Viewer), yellow "SEND INVITE" button, a green info example "Invite sent to rahul@gmail.com (no account yet)", a list "PEOPLE WITH ACCESS" (owner row with an Owner badge, plus 3 collaborators each with an avatar, name, email, role dropdown and a red remove button), and a section "PENDING INVITES" with 2 rows showing an email, a role badge, an orange "PENDING" chip and a "CANCEL" button. A red error example "Already shared with this user".
 - Link tab: two cards "VIEWER LINK" (lavender) and "EDITOR LINK" (blue). Each has an on/off toggle, a bordered read-only box with the link, a "COPY" button, a "REGENERATE" button, and for the editor card a warning "Anyone with this link can edit". Show one link in the disabled state with the text "LINK OFF".
 - A DONE button at the bottom.

8. CONFIRM DELETE: bordered modal "Delete this document? This removes it for everyone and cannot be undone." with CANCEL and a red DELETE button.

9. NOTIFICATIONS DROPDOWN: the navbar bell with a red badge "3" and an open dropdown panel (bordered, hard shadow) titled "NOTIFICATIONS" with a "MARK ALL READ" button and 5 items, each with a small colored icon, a message like "Priya shared 'Project Report Draft' with you as Editor", "Your role on 'Meeting Notes' is now Viewer", "Rahul joined 'Hackathon Plan' as Editor", a relative time, and unread items highlighted yellow with a dot. Also an empty state "NO NOTIFICATIONS YET" and a toast "New notification".

10. JOIN VIA LINK: a centered card with a loading state "JOINING DOCUMENT...", and an error state "LINK INVALID OR TURNED OFF" with a button "GO TO DASHBOARD".

11. SHARED COMPONENTS BOARD: toasts (green success, red error), a "Loading..." box, empty states, a 404 screen "PAGE NOT FOUND" with a button back to the dashboard, the three role badges, and the avatar stack in different sizes.

12. EMAIL TEMPLATES BOARD: three simple email layouts in the same style: an OTP email (big code block and "expires in 10 minutes"), an invitation email ("Priya invited you to edit 'Project Report Draft'" with a yellow "OPEN SYNCPAD" button), and a document-shared email ("Priya shared 'Meeting Notes' with you as Viewer" with an "OPEN DOCUMENT" button).