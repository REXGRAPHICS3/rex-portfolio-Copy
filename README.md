# REX Portfolio

A premium creative portfolio for **REX, Graphic Designer & Web Developer**, with a private admin dashboard.

- **Frontend:** React 18, Vite, Tailwind CSS, Lucide icons (JavaScript)
- **Backend / database / auth / image storage:** Supabase (PostgreSQL, Auth, Storage)
- **Hosting:** Vercel

Everything you see on the public site (text, services, skills, projects, images, links, section visibility) comes from the database and is edited at `/admin`. You never edit code to add a design or change content.

---

## 1. What you get

| Public site | Admin dashboard (`/admin/login`) |
|---|---|
| Hero with your photo, animated roles, social icons | Dashboard overview: counts and recent activity |
| About (journey, background, experience, goals, philosophy) | Portfolio: upload, multi-image gallery, edit, delete, draft / publish, feature, reorder |
| Services cards with icons and hover effects | Profile: photo, name, title, bio, contact info, social links |
| Portfolio: featured section, category filters, lightbox, project pages (`/work/<slug>`) | Services: add, edit, delete, reorder, pick icon |
| Skills with animated progress bars | Skills: add, rename, set level, delete, reorder |
| Contact form saved to the database + WhatsApp / Email / social links | Messages: read, mark read/unread, reply, delete |
| SEO: titles, meta, Open Graph, favicon, sitemap, robots.txt | Settings: title, headline, descriptions, section on/off, password |

---

## 2. Folder structure

```
rex-portfolio/
├── index.html                 # static SEO / Open Graph tags (what LinkedIn & WhatsApp read)
├── vercel.json                # SPA routing, caching and security headers
├── vite.config.js, tailwind.config.js, postcss.config.js
├── .env.example               # copy to .env (never commit .env)
├── scripts/generate-seo.mjs   # builds sitemap.xml + robots.txt before each build
├── supabase/schema.sql        # COMPLETE database: tables, RLS, storage, starter data
├── public/                    # favicon, your photo (default), share image
└── src/
    ├── main.jsx, App.jsx, index.css
    ├── lib/        supabase.js  api.js  storage.js (upload + progress)  defaults.js  icons.jsx  utils.js  useSeo.js
    ├── context/    AuthContext.jsx  SiteContext.jsx
    ├── components/ Navbar Hero About Services Portfolio Skills Contact Footer Lightbox Toast ...
    │   └── admin/  ui.jsx  ImageUploader.jsx  GalleryManager.jsx  ContactInfoCard.jsx  SocialLinksCard.jsx
    └── pages/      Home  ProjectPage  NotFound
        └── admin/  AdminRoutes (route guard)  AdminLayout  Login  Dashboard  Projects  ProjectForm
                    ProfilePage  ServicesPage  SkillsPage  MessagesPage  SettingsPage  ResetPassword
```

---

## 3. Setup, step by step

You need free accounts on [Supabase](https://supabase.com), [GitHub](https://github.com) and [Vercel](https://vercel.com), plus [Node.js 18+](https://nodejs.org).

### Step 1: Create the Supabase project
1. Supabase dashboard → **New project**. Name it `rex-portfolio`, choose a region near you, set a strong database password and save it somewhere safe.
2. Wait for it to finish provisioning (about 2 minutes).

### Step 2: Run the database script (migration)
1. In Supabase open **SQL Editor → New query**.
2. Paste the whole contents of `supabase/schema.sql` and click **Run**. It should end with "Success".
3. It creates the 8 tables, security rules (Row Level Security), the `portfolio` image bucket and starter content (categories, 10 services, 9 skills, settings). It is safe to run again.

### Step 3: Create your administrator account (securely)
1. Supabase → **Authentication → Users → Add user → Create new user**. Enter your email and a strong password. Tick **Auto Confirm User**.
2. **The first user ever created automatically becomes the admin.** Do this step yourself, before sharing the site.
3. Then **close the door behind you**: Supabase → **Authentication → Sign In / Providers** (or *Settings*) → switch **off "Allow new users to sign up"**. This stops strangers creating accounts. (Even if someone did, the database only lets the `admin` role change anything.)
4. Supabase → **Authentication → URL Configuration**: set **Site URL** to your final website address (e.g. `https://rex-portfolio.vercel.app`) and add `https://rex-portfolio.vercel.app/admin/reset` to **Redirect URLs**. This makes "Forgot password" work.

> Lost the admin role by accident? Run in the SQL editor: `update public.profiles set role = 'admin' where email = 'you@example.com';`

### Step 4: Get your Supabase keys
Supabase → **Project Settings → API**. Copy:
- **Project URL**
- **anon public** key

These two are safe to put in the website (they are public by design). **Never** use or paste the `service_role` key anywhere in this project.

### Step 5: Run it on your computer (optional but recommended)
```bash
cd rex-portfolio
cp .env.example .env        # Windows: copy .env.example .env
# edit .env and paste your Project URL and anon key
npm install
npm run dev                 # open http://localhost:5173
```
Open `http://localhost:5173/admin/login`, sign in, and upload your first project.

Without `.env`, the site runs in **preview mode** (default text, no database, contact form disabled) and shows a yellow banner. That is expected.

### Step 6: Deploy to Vercel
1. Create a GitHub repository and push this folder (`.env` is already git-ignored):
   ```bash
   git init && git add . && git commit -m "REX portfolio"
   git branch -M main
   git remote add origin https://github.com/<you>/rex-portfolio.git
   git push -u origin main
   ```
2. Vercel → **Add New → Project** → import the repository. Framework is detected as **Vite** (settings come from `vercel.json`).
3. Before clicking Deploy, open **Environment Variables** and add:
   | Name | Value |
   |---|---|
   | `VITE_SUPABASE_URL` | your Project URL |
   | `VITE_SUPABASE_ANON_KEY` | your anon public key |
   | `VITE_SITE_URL` | your final address, e.g. `https://rex-portfolio.vercel.app` |
4. Click **Deploy**. When it finishes you have:
   - Public site: `https://rex-portfolio.vercel.app`
   - Admin: `https://rex-portfolio.vercel.app/admin/login`

   (If `rex-portfolio` is taken, Vercel gives another name. Put the real address in `VITE_SITE_URL` and redeploy so share previews and the sitemap use it.)

The site no longer needs your laptop, XAMPP or localhost. Content and images live in Supabase.

### Step 7: Custom domain (later)
1. Vercel → your project → **Settings → Domains → Add** (e.g. `rexdesigns.com`) and follow the DNS instructions at your registrar.
2. Change `VITE_SITE_URL` to the new address and **Redeploy**.
3. Update Supabase **Authentication → URL Configuration** (Site URL + the `/admin/reset` redirect) to the new domain.

### Step 8: Updating the website after deployment
- **Content** (projects, text, photos, services, skills, links): use the admin dashboard. It updates instantly, no redeploy.
- **Code or design changes:** edit the code, then `git add . && git commit -m "change" && git push`. Vercel redeploys automatically.
- **Sitemap:** it is generated at build time, so new project pages join it the next time you redeploy (a Vercel "Redeploy" is enough). The site works fine without this.

---

## 4. Using the admin dashboard

- **Portfolio → New project:** add title, description, category, date; choose a cover image (you see a preview, then click **Upload**); add gallery images (select several, preview, **Upload N images**); then **Save** (draft) or **Save & publish**. Use the star to feature, the arrows to reorder, **Publish / Unpublish** to show or hide.
- **Images** are resized to a large (1800px wide) and a thumbnail (640px) version and converted to WebP in your browser before upload, so pages load fast. JPG, PNG and WebP up to 15 MB are accepted.
- **Replacing / removing images:** old files are deleted from storage automatically after you click Save.
- **Profile photo:** Admin → Profile → Replace → Upload → **Save profile**. Your original photo is only resized, never altered. Removing it restores the bundled photo.
- Texts use blank lines for paragraphs.

---

## 5. Security notes

- All permissions are enforced by **Row Level Security** in the database (`supabase/schema.sql`), not only by hiding buttons:
  - Visitors can read published projects, visible services/links, skills, settings and your public profile.
  - Visitors can only **insert** contact messages (with length/format checks). They cannot read them.
  - Only a signed-in user whose profile role is `admin` can create, edit or delete anything or upload/delete images.
- The admin pages are code-split and guarded in the browser (`RequireAdmin`), but the real protection is the database rules above.
- Only the public anon key is in the frontend. Keep your database password and `service_role` key private.
- The contact form has a hidden spam trap and a 30-second client-side cooldown. For heavy spam, add Supabase CAPTCHA protection or a rate-limiting Edge Function later.

---

## 6. Sharing on LinkedIn / WhatsApp

Link previews use the static tags in `index.html` and `public/og-image.jpg` (1200x630 with your photo). Their crawlers do not run JavaScript, so if you change your branding text, edit `index.html` too. After deploying, you can refresh LinkedIn's cache at <https://www.linkedin.com/post-inspector/>.

---

## 7. Troubleshooting

| Problem | Fix |
|---|---|
| Yellow "Preview mode" banner | `.env` / Vercel variables missing or wrong. Add them and restart / redeploy. |
| Login says "This account is not an administrator" | The user is not the first user. Run the `update public.profiles set role = 'admin' ...` SQL above. |
| Upload fails with a permissions error | Re-run `supabase/schema.sql` (it recreates the storage policies) and sign in again. |
| Changes in the admin do not show | Hard refresh the public page. Check the item is *Published* / *Visible*. |
| Page refresh on `/work/...` gives 404 locally | Use `npm run dev` or `npm run preview`. On Vercel `vercel.json` handles this. |
| Password reset link does not work | Check the **Redirect URLs** in Supabase (Step 3.4). |

---

## 8. Commands

```bash
npm run dev       # local development
npm run build     # production build (also regenerates sitemap.xml + robots.txt)
npm run preview   # serve the production build locally
```
