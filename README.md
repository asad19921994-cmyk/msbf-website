# MSBF — Memon School of Islamic Banking & Finance

Enterprise-grade website for the Memon School of Business & Finance (MSBF), operating under Jamia Dar ul Uloom Memon, Karachi.

## Tech Stack

- **Next.js 15** (App Router)
- **TypeScript** (strict mode)
- **Tailwind CSS** — custom MSBF design system
- **Prisma ORM** + **PostgreSQL**
- **NextAuth v4** — credentials authentication with JWT
- **Framer Motion** — animations
- **Cloudinary** — document/image uploads
- **Resend** — transactional email
- **Zod** — server-side validation
- **React Hook Form** — form management

---

## Launch Guide (production)

The site needs four outside services. All have free tiers that are enough to start.

| Service | Used for | Required? |
|---|---|---|
| PostgreSQL database (e.g. Neon or Supabase) | accounts, applications, enquiries, payments | **Yes** |
| Hosting (e.g. Vercel) | runs the website | **Yes** |
| Cloudinary | student document uploads | Yes, if students must upload documents |
| Resend | emails (verification, password reset, status updates, office alerts) | Recommended |

### Step 1 — Create the database
Create a PostgreSQL database and copy its connection string (`postgresql://...`).

### Step 2 — Set environment variables
Copy `.env.example` to `.env` (locally) or add the same variables in your hosting
dashboard. Fill in every value. Important:
- `NEXTAUTH_SECRET`: a long random string (`openssl rand -base64 32`).
- `NEXTAUTH_URL` and `NEXT_PUBLIC_APP_URL`: the real site address, e.g. `https://msbf.edu.pk`.
- `ADMIN_EMAIL` / `ADMIN_PASSWORD`: the first admin login.
- `ADMIN_NOTIFY_EMAIL`: office inbox that gets new enquiries and applications.
- For Resend, verify your sending domain first; `RESEND_FROM_EMAIL` must use that domain.

### Step 3 — Create tables and the admin account (once)
```bash
npm install
npx prisma db push          # creates all tables
SEED_PRODUCTION=true npm run db:seed   # creates the admin + all 14 courses
```
Re-running the seed is safe: it updates courses and never changes an existing admin password.

### Step 4 — Deploy
On Vercel: import the project, add the environment variables, deploy.
`npm run build` runs `prisma generate` automatically.
On your own server: `npm run build && npm start` (Node 20+), behind HTTPS.

### Step 5 — Check after launch
1. Open `/login`, sign in with the admin account → you land on `/admin`.
2. Register a test student, submit an application, upload a document.
3. In `/admin/admissions` open the application, change its status, record a payment.
4. Send a test message from `/contact` and see it under `/admin/enquiries`.

---

## Local development

```bash
npm install
cp .env.example .env        # point DATABASE_URL to a local PostgreSQL
npx prisma db push
SEED_DEMO=true npm run db:seed   # adds a demo student too
npm run dev
```
Dev logins (local only, when ADMIN_PASSWORD is not set):
admin@msbf.edu.pk / Admin@MSBF2026! and demo.student@msbf.edu.pk / Student@MSBF2026!

---

## How the portal works

**Students:** register → (verify email) → complete profile → apply for an open program →
upload documents → track status and messages in the dashboard.

**Admin (`/admin`):**
- **Applications** — search/filter, open an application, move it through
  Submitted → Under Review → Shortlisted → Accepted → Enrolled (or Documents Required / Waitlisted / Rejected).
  The optional message is shown to the student and emailed. Internal notes stay private.
- **Students** — full profiles, verify documents, set batch, deactivate accounts, export CSV.
- **Payments** — fees are recorded by the office from an application page (no online card payments).
- **Enquiries** — messages from the contact form.

**Content** (courses, faculty, news, events, FAQs, statistics, contact details) lives in
`src/data/*.ts`. Edit those files and redeploy to change the public pages.
Which programs accept applications is controlled by `isEnrollmentOpen` in `src/data/courses.ts`
(re-run the seed after changing it).

To make another staff member an admin, register them normally, then run in the database:
`UPDATE users SET role = 'ADMIN' WHERE email = 'their@email';`

---

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── (public pages)      # Home, About, Courses, Faculty, etc.
│   ├── dashboard/          # Student portal pages
│   ├── admin/              # Admin dashboard
│   └── api/                # API routes
├── components/
│   ├── ui/                 # Reusable UI primitives (Button, Card, Input…)
│   ├── layout/             # Navbar, Footer
│   └── home/               # Homepage section components
├── data/                   # Static data (courses, faculty, site config)
├── lib/                    # Prisma, auth, email, cloudinary, utils
├── actions/                # Server Actions
├── types/                  # TypeScript types & NextAuth augmentation
└── middleware.ts            # Route protection

prisma/
├── schema.prisma           # Complete database schema
└── seed.ts                 # Seed script
```

---

## Pages

| Path | Description |
|---|---|
| `/` | Homepage |
| `/about` | About MSBF, mission, vision, history |
| `/courses` | All programs listing |
| `/courses/[slug]` | Individual course detail page |
| `/faculty` | Faculty profiles |
| `/admissions` | Admission process and requirements |
| `/contact` | Contact form |
| `/faq` | Frequently asked questions |
| `/gallery` | Photo gallery |
| `/events` | Events listing |
| `/news` | News and announcements |
| `/downloads` | Brochures, forms, study materials |
| `/login` | Student login |
| `/register` | New student registration |
| `/forgot-password` | Password reset request |
| `/dashboard` | Student portal dashboard |
| `/dashboard/profile` | Student profile management |
| `/dashboard/application` | Application submission and tracking |
| `/dashboard/documents` | Document upload |
| `/dashboard/notifications` | Notifications |
| `/dashboard/settings` | Change password |
| `/admin` | Admin dashboard |
| `/admin/students` | Student management |
| `/admin/admissions` | Application review |
| `/admin/payments` | Payment tracking |
| `/admin/enquiries` | Contact form messages |

---

## Key Features

- ✅ Full admission portal — register, profile, upload documents, apply, track
- ✅ Admin dashboard — applications, students, document verification, payments, enquiries
- ✅ Secure authentication (NextAuth + bcrypt + rate limiting)
- ✅ Document uploads (Cloudinary — JPG, PNG, PDF, max 5MB)
- ✅ Transactional emails (Resend — verification, confirmation, status updates)
- ✅ Complete course catalog with semester-level curriculum
- ✅ SEO-optimised — metadata, OG tags, sitemap, robots.txt
- ✅ Accessible — WCAG AA, keyboard navigation, ARIA labels, skip link
- ✅ Responsive — mobile, tablet, and desktop
- ✅ Route protection via Next.js middleware
- ✅ Server validation with Zod on all forms

---

## Institution

**Memon School of Business & Finance (MSBF)**  
Under Jamia Dar ul Uloom Memon  
New Memon Masjid, M.A Jinnah Road, Karachi, Pakistan  
msbf@darululoommemon.edu.pk
