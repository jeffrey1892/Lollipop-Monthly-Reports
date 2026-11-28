# Put the app online for testing (about 20–30 minutes)

This gets you a real link you can open on your phone. Claude, email and instant updates stay in **test mode**:
- outreach drafts and summaries use built-in placeholder text
- emails are recorded but not sent
- screens refresh every few seconds instead of instantly

You can add those services later.

## 1. Supabase (the database), about 10 minutes

1. Go to **supabase.com** and sign up (or sign in) with GitHub.
2. Click **New project**.
   - Name: `ypo-lead-session`.
   - Database password: click **Generate a password**, or pick one with **letters and numbers only** (symbols can break the connection string). Save it somewhere; you'll need it in step 2.6.
   - Region: **East US**.
   - Click **Create new project** and wait a minute or two.
3. In the left menu, open **SQL Editor** and click **New query**.
4. Open `ypo-lead-session/supabase/setup-all.sql` from GitHub (click **Raw**), copy all of it, paste it into the query box, and click **Run**. You should see "Success". This creates the tables, the January 20 event and a 12-person demo event.
5. Click **Connect** at the top of the project page and choose the **Transaction pooler** connection string. It looks like:
   `postgresql://postgres.abcdefgh:[YOUR-PASSWORD]@aws-0-us-east-1.pooler.supabase.com:6543/postgres`
6. Replace `[YOUR-PASSWORD]`, brackets included, with your database password. This is your **DATABASE_URL**. Keep it private and don't paste it into chat.

## 2. Vercel (the website), about 10 minutes

1. Go to **vercel.com** and sign up (or sign in) with GitHub. If asked, give Vercel access to the `Lollipop-Monthly-Reports` repository.
2. Click **Add New… → Project** and **Import** `Lollipop-Monthly-Reports`.
3. Set **Root Directory** to `ypo-lead-session`. The framework should show **Next.js**.
4. Open **Environment Variables** and add:

   | Name | Value |
   |---|---|
   | `DATABASE_URL` | your connection string from step 1.6 |
   | `ADMIN_EMAILS` | `jeffmarks222@gmail.com` |
   | `ADMIN_PIN` | a short PIN you choose, e.g. 4–6 digits |
   | `SESSION_SECRET` | any long random text, at least 32 characters |
   | `CRON_SECRET` | any other long random text |

5. Click **Deploy**.
6. **Point Vercel at the app's branch.** The app lives on the branch `claude/harvard-ypl-lead-app-jgdnnz`, not `main`, so the first deploy may fail with "Root Directory does not exist". If it does:
   1. Go to the project's **Settings → Environments → Production → Branch Tracking** (in some versions, **Settings → Git → Production Branch**).
   2. Change the branch to `claude/harvard-ypl-lead-app-jgdnnz` and save.
   3. Go to **Deployments** and click **Redeploy**.
7. When it says **Ready**, click **Visit**. Your link looks like `https://ypo-lead-session-xxxx.vercel.app`.

## 3. Try it

- **Demo session with 12 people already in it:** `https://YOUR-LINK/e/demo/login`. Sign in as `alex@example.com`, `priya@example.com` and so on, using any first name from the demo list.
- **The real January 20 event:** `https://YOUR-LINK/e/ypo-week-2-lead-session/register`.
- **Facilitator view:** sign in with `jeffmarks222@gmail.com`, enter your PIN, and open **Admin**. From there you can show the QR code, download the PowerPoint, and change the speaking order.
- **Two phones (or a phone and a laptop):** sign in as two different demo people to see offers and ratings move between them.

Signing in on the demo event is separate from the real event. Use **Sign out** to switch.
