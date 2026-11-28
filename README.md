# Anushka Nirmal — Portfolio Website

A personal portfolio website for **Anushka Nirmal**, a B.Tech Information Technology student at **VIT Pune** and an aspiring software developer interested in C++, Data Structures & Algorithms, web development, and AI.

The portfolio brings together an introduction, project showcase, skills, education, and contact information in a colorful, interactive design.

## ✨ Features

- **Animated hero section** introducing Anushka and her interests.
- **About section** sharing her learning journey and goals.
- **Interactive project cards** that can be flipped to reveal project details and GitHub links.
- **Dynamic project data** — fetched from Supabase, with hardcoded fallback.
- **Contact form** that saves messages to the database (honeypot, rate limiting, validation).
- **Admin dashboard** at `/admin` for managing messages, projects and portfolio info.
- **Skills and technology highlights** for C++, DSA, AI, web development, Git, and learning.
- **Education section** featuring B.Tech in Information Technology at VIT Pune.
- **Responsive layout** for desktop, tablet, and mobile screens.
- **Motion and visual effects**, including scroll reveals, animated backgrounds, cursor interactions, and a 3D-style cube.

## 🏗 Architecture

```
Frontend (existing bundle)  ──▶  Vercel Serverless (/api)  ──▶  Supabase PostgreSQL
Admin   (admin/index.html)  ──▶  Supabase JS (anon key + RLS)
```

- **`/api/contact`** — POST, validates & stores messages (service key, bypasses RLS).
- **`/api/projects`** — GET, returns all projects (anon key, public read via RLS).
- **`/api/portfolio`** — GET, returns portfolio info rows (anon key, public read via RLS).
- **`/api/config`** — GET, returns public Supabase URL and anon key for the admin page.

## 📂 Project Structure

```
Anushka Nirmal Portfolio.html   ← patched frontend (design untouched)
admin/index.html                ← protected admin dashboard
api/contact.js                  ← contact form handler
api/projects.js                 ← public projects endpoint
api/portfolio.js                ← public portfolio info endpoint
api/config.js                   ← public config (anon key only)
supabase/schema.sql             ← database schema + seed data + RLS
vercel.json                     ← headers, rewrites, security
patch_portfolio.py              ← reproducible patch script
.env.example                    ← required environment variables
.gitignore
README.md
```

## 🚀 Setup & Deployment

### 1. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a free project.
2. Open the **SQL Editor** in the Supabase dashboard.
3. Copy the entire contents of `supabase/schema.sql` and run it.
4. Confirm the tables (`contact_messages`, `projects`, `portfolio_info`, `admin_users`, `rate_limits`) were created under **Table Editor**.

### 2. Create the Admin User

1. In the Supabase dashboard, go to **Authentication** → **Users** → **Add user**.
2. Enter your admin email (e.g. `anushkanirmal294@gmail.com`) and a strong password.
3. Copy the user's **UUID** from the users list.
4. In the SQL Editor, run:
   ```sql
   INSERT INTO admin_users (id, email) VALUES ('<paste-uuid>', '<your-email>');
   ```

### 3. Copy Your Keys

From **Project Settings** → **API**:
- `SUPABASE_URL` — the project URL (e.g. `https://abc123.supabase.co`)
- `SUPABASE_ANON_KEY` — the `anon` / `public` key
- `SUPABASE_SERVICE_KEY` — the `service_role` key (keep secret!)

### 4. Deploy to Vercel

1. Push this repo to GitHub (make sure `.env` is in `.gitignore`).
2. Import the repo in [vercel.com](https://vercel.com).
3. In **Settings → Environment Variables**, add:
   | Name | Value |
   |------|-------|
   | `SUPABASE_URL` | `https://your-project.supabase.co` |
   | `SUPABASE_ANON_KEY` | `eyJ…your-anon-key` |
   | `SUPABASE_SERVICE_KEY` | `eyJ…your-service-key` |
4. Deploy. Vercel auto-detects `vercel.json` and the `/api` directory.

### 5. Verify

- Visit your site — projects should load from the database.
- Submit the contact form — check the `contact_messages` table.
- Go to `/admin` — log in with the admin account.
- Confirm a non-admin email is rejected.

## 🔒 Security

- **Row Level Security** — public can only SELECT `projects` and `portfolio_info`. No public access to `contact_messages` or `admin_users`.
- **Service key** is used only in `/api/contact` (server-side) to insert messages. It's never sent to the browser.
- **Admin check** — the admin page verifies the user exists in `admin_users` after login. Non-admin accounts are signed out.
- **Security headers** — `vercel.json` adds `X-Frame-Options`, `X-Content-Type-Options`, `X-XSS-Protection`, `Referrer-Policy`, and `Permissions-Policy`.
- **Admin noindex** — `/admin` routes have `X-Robots-Tag: noindex, nofollow`.
- **Contact form anti-spam** — honeypot field, minimum fill-time check (2s), link-count limit (3), IP rate limiting (5/hour).

## 🧪 Re-running the Patch

If you need to re-apply the frontend patches from scratch:

```bash
# Restore the backup
copy "Anushka Nirmal Portfolio.html.bak" "Anushka Nirmal Portfolio.html"

# Run the patch
python patch_portfolio.py "Anushka Nirmal Portfolio.html"
```

## 📬 Contact

- **Email:** [anushkanirmal294@gmail.com](mailto:anushkanirmal294@gmail.com)
- **GitHub:** [Anushka-Nirmal](https://github.com/Anushka-Nirmal)
- **LinkedIn:** [anushka-nirmal](https://www.linkedin.com/in/anushka-nirmal)

---

Made with curiosity, creativity, and a love for building useful technology. 💗
