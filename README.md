# APIHub

APIHub is a catalog of APIs. You can browse (10 APIs a page), sort, search and filter APIs by version, and see their endpoints. Anyone can browse the public APIs. Signed-in users also see internal APIs, and admins can add, edit and delete APIs and invite people. Accounts are invite-only: see [Accounts and invites](#accounts-and-invites).

This guide takes you from a fresh download to the app running on your computer. It assumes no experience with the tools involved.

---

## Assumptions

The brief left some things open. These are the general assumptions the app is built on.

- **Accounts and sign-in are needed to view internal APIs.** The data includes **internal** APIs, which shouldn't be public, and the brief asks for adding, editing and deleting APIs, which shouldn't be open to everyone. So:
  - Anyone who isn't signed in can only **view** APIs, and only the ones that aren't internal.
  - Signed-in **users** can also view internal APIs.
  - **Admins** can also add, edit and delete APIs, and manage accounts.

  See [Accounts and invites](#accounts-and-invites).

- **Accounts are invite-only.**
  - An admin invites someone by email and chooses whether they'll be a user or an admin.
  - The invite code works once, only for that email, and expires after 7 days.
  - The very first admin is created from the command line (`npm run user:create`), since there's no one yet to send an invite.
- **Search, sort and pagination happen on the server.** The frontend asks the backend for one page at a time, already searched and sorted, and never holds the whole catalog. That keeps the app working as the catalog grows, and the rules for matching and ordering live in one place.
- **APIs are versioned.** Every API belongs to a version (v1, v2, …), and the APIs in `apis.json` are v1. Admins choose a version when adding an API, either an existing one or a new one, and the catalog can be filtered by version. See [API names](#api-names).

---

## What's in this project

The app has two parts that run at the same time, each in its own folder:

| Folder                   | What it is                                                                                            | Runs at               |
| ------------------------ | ----------------------------------------------------------------------------------------------------- | --------------------- |
| [`backend/`](backend/)   | The **server**. It stores the data and answers requests such as "list the APIs" or "delete this API". | http://localhost:4000 |
| [`frontend/`](frontend/) | The **website** you open in your browser. It gets its data from the backend.                          | http://localhost:3000 |

The website needs the backend, so **both must be running** for the app to work.

`apis.json` at the top of the project holds the sample APIs that get loaded into the database.

<details>
<summary>The tools it's built with (you don't need to know these to run it)</summary>

| Tool                          | What it does here                                                                                |
| ----------------------------- | ------------------------------------------------------------------------------------------------ |
| [Node.js](https://nodejs.org) | Runs JavaScript outside a browser. Both parts run on it.                                         |
| npm                           | Comes with Node.js. Downloads the libraries each part needs and runs its commands (`npm run …`). |
| TypeScript                    | JavaScript with types. Every source file is `.ts` or `.tsx`.                                     |
| Express                       | The backend's web server.                                                                        |
| SQLite                        | The database: a single file, `backend/data/apihub.db`. There is no database server to install.   |
| Prisma                        | Talks to the database for the backend and keeps its tables up to date ("migrations").            |
| Next.js + React               | Builds the website.                                                                              |
| MUI                           | The website's ready-made buttons, forms and layout.                                              |
| axios                         | Sends requests from the website's server to the backend.                                         |

</details>

---

## 1. Install what you need (once)

You need **Node.js version 22.9 or newer**. npm comes with it.

1. Download the **LTS** version from https://nodejs.org and install it.
2. Open a terminal:
   - **macOS:** open the _Terminal_ app.
   - **Windows:** open _PowerShell_, or a WSL/Ubuntu terminal if you use WSL.
   - **Linux:** open your terminal app.
3. Check the install by typing this and pressing Enter:

   ```bash
   node -v
   ```

   It should print a version such as `v22.12.0`. If it says the command was not found, close the terminal, open a new one and try again. If the number is below 22.9, install a newer version.

You'll also need [Git](https://git-scm.com/downloads) to download the project, unless you got it as a zip file.

---

## 2. Get the code (once)

```bash
git clone https://github.com/rodean1/apihub.git
cd apihub
```

`cd` means "change directory": it moves the terminal into a folder. Every command below starts from this `apihub` folder unless it says otherwise.

---

## 3. Set up the backend (once)

```bash
cd backend
npm install
cp .env.example .env
npm run setup
```

Each command does the following:

- `npm install` downloads the libraries the backend needs into `backend/node_modules/`. It takes a minute or two the first time.
- `cp .env.example .env` copies the example settings file. On Windows PowerShell, use `copy .env.example .env` instead. The defaults work as they are: see [Settings](#settings) if you want to change anything.
- `npm run setup` creates the database (`backend/data/apihub.db`) and loads the sample APIs from `apis.json`. It should end with `Seeded 21 APIs …`.

Then create your own admin account, the first one. Choose your own email and a password of at least 8 characters:

```bash
npm run user:create -- --email you@example.com --password 'choose-a-password' --role ADMIN
```

It prints `Saved you@example.com as ADMIN`. Everyone after you is invited from the app. Running the command again for the same email resets that account's password and role, which is also how to get back in if you forget your password.

---

## 4. Set up the frontend (once)

Go back up to the `apihub` folder, then into `frontend`:

```bash
cd ../frontend
npm install
```

The frontend needs no settings file. It looks for the backend at http://localhost:4000 by default.

---

## 5. Run the app (every time)

You need **two terminal windows open at the same time**, one per part. Each one keeps running until you stop it.

**Terminal 1: the backend**

```bash
cd apihub/backend
npm run dev
```

Wait for `APIHub backend listening on http://localhost:4000`.

**Terminal 2: the frontend**

```bash
cd apihub/frontend
npm run dev
```

Wait for `Ready`, then open **http://localhost:3000** in your browser, and click **Sign in** with the admin account you created in step 3.

**To stop the app,** click in each terminal and press `Ctrl + C`. To start it again later, repeat this step only; steps 1 to 4 are one-time.

While `npm run dev` is running, saving a code file restarts the backend or refreshes the website automatically.

---

## API names

Every API belongs to a **version**: v1, v2, v3 and so on. The APIs from `apis.json` are all v1. When an admin adds or edits an API, they pick one of the versions already in use, or **New version**, which is always the next number. The **Version** menu above the catalog shows one version at a time, or all of them.

An API's **name** must be unique within its version, ignoring case: "Billing" and "billing" can't both be in v1, but "Billing" can be in v1 and in v2. Each API gets an **ID** that the app makes up, such as `b006a757-cddb-4361-83f5-16aac0661417`. That's what its web address uses, and it never changes, so renaming an API doesn't break links to it. Each API also has a readable **slug** made from its name: "Billing Events" becomes `billing-events`, shown on its card and page. The same name keeps the same slug in each version. If a different name in the same version would produce the same slug, the new API gets a number: "C++ Tools" is `c-tools`, and "C# Tools" is then `c-tools-2`. A name with no letters or digits, such as "日本語", gets the slug `api`.

Within one API, each **endpoint** must have a different method and path, again ignoring the path's case: `GET /jobs` and `POST /jobs` can both exist, but not `GET /jobs` and `GET /Jobs`.

---

## Accounts and invites

| Who                | Can                                                                       |
| ------------------ | ------------------------------------------------------------------------- |
| Anyone, signed out | Browse and search APIs that aren't internal                               |
| **User**           | Also see **internal** APIs, which show an "Internal" badge                |
| **Admin**          | Also add, edit and delete APIs, invite people, and change or delete users |

To signed-out visitors, internal APIs don't exist: they're missing from the list and their pages show "not found".

**Nobody can sign up without an invite.** To invite someone:

1. As an admin, click **Invites** at the top, enter their email, choose **User** or **Admin**, and click **Send invite**.
2. The app doesn't send real email yet. Instead, the email appears in **the backend's terminal** (Terminal 1), between two lines, with the invite code and a sign-up link:

   ```
   ────────────────────────────────────────────────────────────────
   📧 Email (not sent: printed instead)
   To:      ana@example.com
   Subject: You're invited to APIHub
   …
   Your invite code: Pfl7te2M6WO5idOSKRV90A

   Create your account: http://localhost:3000/register?email=ana%40example.com&code=Pfl7te2M6WO5idOSKRV90A
   ```

3. Send them the link, or open it yourself in another browser to try it. It opens the sign-up form with the email and code filled in, so they only choose a password.

An invite code works **once**, only for **the email it was sent to**, and for **7 days**. Inviting the same email again replaces the old code. The Invites page lists invites nobody has used yet, and **Revoke** cancels one.

On the **Users** page, an admin can change anyone's role or delete their account. The change applies at once, even to someone who is signed in. You can't change your own role or delete yourself, so there's always at least one admin.

---

## Settings

The backend reads its settings from `backend/.env`. Every setting is optional:

| Setting        | Default                                   | What it's for                                                                                                                                                                                                                                                                                                 |
| -------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PORT`         | `4000`                                    | The port the backend listens on                                                                                                                                                                                                                                                                               |
| `DATABASE_URL` | `file:./data/apihub.db`                   | Where the database file lives                                                                                                                                                                                                                                                                                 |
| `CORS_ORIGIN`  | `http://localhost:3000`                   | Which website may call the backend from a browser. The APIHub website doesn't need it: its server makes every call.                                                                                                                                                                                           |
| `SEED_FILE`    | `../apis.json`                            | The sample data `npm run setup` loads                                                                                                                                                                                                                                                                         |
| `APP_URL`      | `http://localhost:3000`                   | The website's address, used for the sign-up link in invite emails                                                                                                                                                                                                                                             |
| `AUTH_SECRET`  | a random one each time the backend starts | The key that signs sign-in sessions. If it isn't set, **everyone is signed out whenever the backend restarts**, including when you save a backend file during `npm run dev`. Set it to a long random value to stay signed in: `openssl rand -hex 32` makes one. It's **required** when `NODE_ENV=production`. |

If you change the backend's port, tell the frontend: create `frontend/.env.local` containing `API_URL=http://localhost:<port>`, then restart the frontend.

---

## Useful commands

Run these in the folder named.

| Folder     | Command                                                      | What it does                                                                                                                                                             |
| ---------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `backend`  | `npm run setup`                                              | Applies database updates and reloads the sample APIs. **This replaces every API with the ones in `apis.json`.**                                                          |
| `backend`  | `npm run db:migrate`                                         | Applies database updates only. Run it after pulling changes that add a migration.                                                                                        |
| `backend`  | `npm run db:reset`                                           | Deletes the database and rebuilds it empty, **accounts included**. Then run `npm run db:seed` to load the sample APIs again, and `npm run user:create` to make an admin. |
| `backend`  | `npm run user:create -- --email … --password … --role ADMIN` | Creates an account, or resets the password and role of an existing one. `--role` is `USER` (the default) or `ADMIN`.                                                     |
| `backend`  | `npm run db:studio`                                          | Opens a page in your browser where you can look at and edit the database directly                                                                                        |
| either     | `npm test`                                                   | Runs the automated tests                                                                                                                                                 |
| `frontend` | `npm run lint`                                               | Checks the code against the project's style rules                                                                                                                        |

---

## Troubleshooting

**The website says it "could not reach the APIHub backend".**
The backend isn't running, or it's on a different port. Check Terminal 1 for errors, and see [Settings](#settings) if you changed the port.

**`Error: listen EADDRINUSE: address already in use :::4000`, or the same for `3000`.**
Something is already using that port, often a copy of the app you started earlier in another terminal. Find that terminal and stop it with `Ctrl + C`, or restart your computer if you can't find it.

**The backend logs `no such table`, or the website shows an empty catalog.**
The database hasn't been set up. Run `npm run setup` in the `backend` folder.

**I keep getting signed out.**
Without `AUTH_SECRET`, every backend restart signs everyone out, and `npm run dev` restarts it whenever you save a backend file. Set `AUTH_SECRET` in `backend/.env` (see [Settings](#settings)).

**"Too many wrong passwords. Try again in … minutes."**
After 5 wrong passwords for one email, signing in to it is blocked for 15 minutes. Wait, or restart the backend, which clears the count. If you've forgotten the password, reset it with `npm run user:create`.

**The backend logs `no such table: users` or `invites`.**
Your database was made before accounts were added. In the `backend` folder, run `npm run db:reset`, then `npm run db:seed`, then create your admin again with `npm run user:create`. This deletes everything in the database.

**`npm install` fails while building `better-sqlite3`.**
That library talks to the database and normally downloads ready-made. If that fails, npm tries to build it and needs build tools: on macOS run `xcode-select --install`, on Ubuntu or WSL run `sudo apt install build-essential python3`. Also make sure Node.js is version 22.9 or newer. Then run `npm install` again.

**`'cp' is not recognized`, on Windows.**
Use `copy .env.example .env` instead.

---

## Learn more

- [backend/docs/WALKTHROUGH.md](backend/docs/WALKTHROUGH.md) explains how the backend works, file by file.
- [frontend/README.md](frontend/README.md) and [frontend/STYLE.md](frontend/STYLE.md) cover the website's code and the conventions to follow when changing it.
