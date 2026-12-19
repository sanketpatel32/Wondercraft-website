<p align="center">
  <img src="./public/wondercraft.png" alt="Wondercraft Logo" width="96" height="96" style="border-radius: 16px;" />
</p>

<h1 align="center">Wondercraft</h1>
<p align="center"><b>Next-Generation Server Configuration & Diagnostic Tracking Console</b></p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=next.js&logoColor=white" alt="Next.js" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/MongoDB-Database-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB" />
  <img src="https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

---

Wondercraft collects server configuration requests. Administrators build checklists, share forms with clients and update the status of submissions. Clients can return with a tracking token to check progress.

## Local setup

Use Node.js 24, npm and a local MongoDB server. From the repository root, run the following in Bash.

```shell
npm ci
cp .env.example .env.local
```

Edit the private copy of the [environment template](.env.example) in the project root. In PowerShell, run `npm ci` and copy the template with `Copy-Item .env.example .env.local`.

| Setting | What to enter |
| --- | --- |
| `MONGODB_URI` | Use an isolated database for development. Check the target before running setup. |
| `JWT_SECRET` | A unique random session secret. Set the same value for every instance of this app. |
| `SEED_ADMIN_EMAIL` | Email address for the first superadmin. |
| `SEED_ADMIN_PASSWORD` | A unique password of at least 12 characters and at most 72 UTF-8 bytes. |

Generate the session secret locally with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Keep the result private. Next.js expands dollar signs in environment files. Escape a literal dollar sign in a password with a backslash.

Run `npm run db:seed` once to create the first superadmin. This command uses Next.js environment loading in development mode by default. Shell variables take precedence over file values. If a superadmin already exists, the command leaves that account unchanged. Remove both seed variables from the environment after setup.

Start the app with `npm run dev` and sign in at [the local login page](http://localhost:3000/login). Create a form, submit it with sample data and use the returned token on the [tracking page](http://localhost:3000/track-status).

### Existing installations

Set a private `JWT_SECRET` before updating. The built-in fallback is gone. Changing the key invalidates existing sessions. If an earlier setup used the bundled administrator credentials, replace them through your authorized account management process. Running the seed command again will not reset an account.

### Checks

Run `npm test` and `npm run typecheck`. The tests mock database writes and exercise session signing and dashboard redirects locally. Run `npm run lint` to check the full project.

---

## 🌟 Key Capabilities

* 🛠️ **Dynamic Form Canvas**
  Build custom server specification templates on a responsive builder grid. Drag, reorder, toggle validation rules, and configure choice parameters on the fly using unified visual inputs.

* 📡 **Live Diagnostic Pipeline**
  Track incoming client request payloads inside the control console. Review specifications and update provisioning status in real-time.

* 🔮 **Interactive Ticket Tracking**
  Clients receive a unique reference token upon submission, allowing them to track server setup progress on a high-tech status board containing live progress steps:
  * **Queued for Auditing**
  * **Active Evaluation**
  * **Deployment Complete / Request Denied**

* 🔒 **Staff Roster Console**
  Super-administrators can manage access credentials, register new admin profiles, or pause/terminate existing console accounts dynamically.

---

## 🎨 Visual Design Tokens

* **Cyberpunk Aesthetic:** Deep slate backdrops combined with glowing neon-cyan indicators.
* **Responsive Layouts:** Sidebar and grid structures optimized for mobile, tablet, and widescreen monitors.
* **Fluid Motion:** Satisfying micro-interactions, canvas additions, and page route transitions powered by Framer Motion.
* **Clean Scrollbars:** Customized thin, color-matched scrollbars throughout the application.

---

<p align="center">
  <sub>Wondercraft Server Operations. Built with Next.js, Tailwind CSS, Framer Motion, and MongoDB.</sub>
</p>
