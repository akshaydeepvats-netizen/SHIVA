# SHIVA

SHIVA turns this semester's college subjects into a career roadmap. The look is holographic: glass panels over a live background (glowing particles flowing like the Ganga around your cursor, aurora curtains and a slowly turning mandala), with Shiva motifs: a trident emblem, a crescent moon, a mandala around the progress ring and a wireframe Himalayan ridgeline. A light pearl version follows your system theme.

Pick your programme (B.Tech or BCA), branch or specialisation and semester, choose a target role, and the app shows:

- what each subject is used for in that role,
- the bridge skills your classroom does not teach,
- a one-weekend mini project and a four-week capstone plan with a task checklist,
- a semester story that turns finished work into resume lines.

It is plain HTML, CSS and JavaScript. There is no build step, no framework and no server.

## Run it

Open `index.html` in any modern browser.

Accounts use the browser's secure crypto, which needs `https://` or `localhost`. Opening the file directly works in current Chrome, Edge and Firefox. If your browser blocks it, serve the folder instead:

```
python3 -m http.server 8000
```

Then visit http://localhost:8000.

## Built for the long run

- **Role match**: the Overview ranks the three roles your current subjects fit best, with a Switch button.
- **Exam-aware pacing**: set your next exam date (setup step 4). Three weeks out the pace halves, in the last week the project pauses.
- **Streak and badges**: finish a skill or task each day to build a streak. Seven badges, from First step to Capstone shipped.
- **Next semesters**: focus, build and apply guidance for this and the next two semesters (BCA 3-year path included). Edit `ROADMAP` in `js/data.js`.
- **Learn links**: each bridge skill links to video tutorials and free-course searches.
- **Backup and restore** (Story tab): copy or download your progress as JSON, restore it from a file or pasted text. Imports are validated and cleaned. Works for guests too, and moves progress between devices.
- **Install and offline**: served over https or localhost, the browser offers to install SHIVA, and it then opens without internet (`manifest.webmanifest`, `sw.js`). Bump `VERSION` in `sw.js` when you change files.

## Accounts, guest mode and saving

- **Create account / Log in**: the first screen. Name, email and a password of at least 8 characters with a letter and a number.
- **Continue as guest**: try everything without an account. Nothing is saved. Refreshing or closing the page starts over. A guest who then creates an account keeps what they have done so far.
- **Automatic saving**: for logged-in users every change (ticked skills and tasks, subjects, role, saved semesters) is stored straight away, and the sidebar shows when it was last saved. Reopening the page signs you back in and restores everything.
- **Log out** keeps your data for next time. **Delete account** removes the login and all saved data.

How it works, and its limits:

- Accounts are stored in this browser's localStorage, on this device. There is no server, so an account does not follow you to another browser or phone, and clearing the browser's site data removes it.
- Passwords are never stored. Each is salted and hashed with PBKDF2 (SHA-256, 150,000 rounds) using the browser's Web Crypto. Five wrong attempts in a row lock the form for 30 seconds.
- Because it is all client-side, treat this as a convenience login, not protection against someone who has access to your browser profile. For accounts that work across devices you need a backend (for example Firebase or Supabase). The places to change are `registerAccount`, `loginAccount`, `save` and `loadUserData` in `js/app.js`.

## Project layout

```
shiva/
  index.html      page structure, sign-in panel and app
  css/styles.css  all styling, light and dark themes
  js/data.js      subjects, roles, bridge skills, projects, programmes and semester lists
  js/app.js       state, accounts, subject matching and the interface
  js/bg.js        the live background (flow-field particles and aurora)
  assets/logo.svg the SHIVA emblem (also used as the favicon)
  sw.js           offline cache (installable app)
  manifest.webmanifest
  README.md
```

## What is covered

- **B.Tech**: CSE, IT, AI & Data Science, ECE, EEE, Mechanical, Civil. Semesters 1 to 8. Semesters 1 and 2 are common to every branch.
- **BCA**: General, AI & Machine Learning, Data Science & Analytics, Cyber Security, Cloud Computing, Full Stack Web & Mobile, Game Design & Multimedia. Semesters 1 to 8. Semesters 1 and 2 are common, 3 to 6 are the three-year degree, and 7 and 8 apply to the four-year BCA (Honours).
- **Other**: paste any list of subjects.
- **Roles**: Web Development, AI / ML, Cybersecurity, Data & Product, Embedded & IoT, Robotics & Automation, CAD & Simulation, Cloud & DevOps, Game & Creative Tech. Roles that suit your branch carry a gold dot.

The semester lists are typical syllabus patterns, not the official scheme of any one university. Universities name and order subjects differently, so check them against your own and edit the text box in the app, or edit the lists in `js/data.js`.

## How matching works

Each line you enter is compared with a list of patterns in `SUBJ` (in `js/data.js`). The first pattern that fits decides which subject it maps to, so the order in `ORDER` matters. Lines that match nothing are listed under the text box as "Not recognised".

## Customise

**Change a semester list.** Edit `COMMON`, `BT_SEMS`, `BCA_COMMON` or `BCA_BR`. Subjects are separated by `|`. Avoid commas inside a subject name, because commas split lines.

**Add a BCA specialisation or B.Tech branch.** Add it to `BCA_P.branches` (or `BTECH.branches`), add its semester lists, and list its suited roles in `SUGGEST`.

**Add a subject.**

```js
SUBJ.quantum = {
  short: 'Quantum',
  name: 'Quantum Computing',
  topics: 'Qubits, gates, algorithms',
  re: /quantum comput/,
  uses: { ml: 'Hybrid quantum-classical models are an active research area.' },
  gen: 'Used as a research direction rather than a day-to-day skill.'
};
ORDER.splice(ORDER.indexOf('ml'), 0, 'quantum'); // place it before any pattern it could clash with
```

`uses` holds role-specific sentences. `gen` is the fallback for roles without one.

**Add a role.** Add an entry to `ROLES`, then add matching `GAPS.<id>` (bridge skills, each with a `lvl` of 1 to 3) and `PLAN.<id>` (a weekend project and four weeks of tasks). Optionally add the role id to `SUGGEST` for the branches it suits.

## Deploy

Any static host works over https.

- **GitHub Pages**: push the folder to a repository, then Settings > Pages > deploy from the main branch.
- **Netlify or Vercel**: drag the folder onto the dashboard.

## Ideas for next steps

- Move accounts to a real backend so progress follows students across devices.
- Let colleges upload their own syllabus as a file and map it automatically.
- Use an AI model to map subjects the patterns do not recognise.
- Offer a first-year onboarding dashboard to colleges (B2B licensing).
