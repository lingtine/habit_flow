# HabitFlow - Personal Habit Dashboard

A modern habit tracking dashboard built with Next.js 16, Firebase, and TailwindCSS. Track daily habits on a monthly grid, build streaks, and visualize your consistency.

---

## Tech Stack

| Layer        | Technology                                  |
| ------------ | ------------------------------------------- |
| Framework    | Next.js 16 (App Router, Turbopack)          |
| Language     | TypeScript 5                                |
| Styling      | TailwindCSS 4 + shadcn/ui + tw-animate-css |
| Auth         | Firebase Authentication (Email + Google)    |
| Database     | Cloud Firestore                             |
| State        | Zustand (UI) + TanStack Query (server)      |
| Forms        | React Hook Form + Zod                       |
| i18n         | next-intl (Vietnamese + English)            |
| Date utils   | date-fns + date-fns-tz                      |
| Icons        | Lucide React                                |

---

## Features

- **Monthly habit grid** -- each row = 1 day, each column = 1 habit, click to toggle (done / flagged / empty)
- **Auto status column** -- marks green when all habits in a day are complete, red dot if any flagged
- **Right-click notes** -- add notes to any cell explaining why it was flagged
- **Month navigation** -- slide between months with previous / next / today buttons
- **Dashboard overview** -- summary cards (active habits, done today, streaks, completion rate)
- **Firebase auth** -- sign in with email/password or Google, data isolated per user
- **Multi-language** -- Vietnamese (default) and English, switchable in header and settings
- **Dark mode** -- toggle in header, persists to localStorage
- **Responsive** -- collapsible sidebar, works on mobile and desktop

---

## Project Structure

```
src/
├── app/
│   ├── [locale]/
│   │   ├── (auth)/
│   │   │   └── login/page.tsx        # Login / Sign up page
│   │   ├── (dashboard)/
│   │   │   ├── page.tsx              # Overview dashboard
│   │   │   ├── habits/page.tsx       # Monthly habit grid
│   │   │   └── settings/page.tsx     # Settings page
│   │   └── layout.tsx                # Root locale layout (providers)
│   ├── layout.tsx                    # Minimal root layout
│   └── globals.css                   # Theme + animations
├── components/
│   ├── auth/auth-guard.tsx           # Redirect to login if not authenticated
│   ├── habits/
│   │   ├── monthly-grid.tsx          # Main grid table
│   │   ├── cell-button.tsx           # Individual cell (done/flagged/empty)
│   │   ├── month-navigator.tsx       # Month prev/next/today controls
│   │   ├── habit-form.tsx            # Add/edit habit dialog
│   │   ├── note-dialog.tsx           # Cell note dialog
│   │   └── delete-confirm.tsx        # Delete confirmation dialog
│   ├── layout/
│   │   ├── sidebar.tsx               # Navigation sidebar with user info
│   │   ├── header.tsx                # Top bar (theme, language, notifications)
│   │   └── language-switcher.tsx     # vi/en toggle
│   └── ui/                           # shadcn/ui primitives
├── hooks/
│   ├── use-habits.ts                 # Firestore CRUD for habits
│   ├── use-cells.ts                  # Firestore sync for cell check-ins
│   └── use-mounted.ts               # SSR hydration guard
├── lib/
│   ├── firebase/
│   │   ├── config.ts                 # Firebase app init
│   │   ├── auth-context.tsx          # AuthProvider + useAuth hook
│   │   └── firestore.ts             # Firestore read/write functions
│   ├── store.ts                      # Zustand store (UI state + cells)
│   ├── types.ts                      # TypeScript interfaces
│   └── mock-data.ts                  # Stat helpers (getTodayStats, getStreakCount)
├── i18n/
│   ├── routing.ts                    # Locale config (vi, en)
│   ├── request.ts                    # Server-side message loader
│   └── navigation.ts                # Locale-aware Link, useRouter
├── messages/
│   ├── vi.json                       # Vietnamese translations
│   └── en.json                       # English translations
└── middleware.ts                     # Locale redirect middleware
```

---

## Prerequisites

- **Node.js** >= 18.17
- **npm** >= 9
- A **Firebase project** with Authentication and Firestore enabled

---

## Local Development

### 1. Clone and install

```bash
git clone <your-repo-url>
cd dashboard-user
npm install
```

### 2. Create Firebase project

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create a new project (or use existing)
3. Enable **Authentication** > Sign-in method:
   - Email/Password -- **Enable**
   - Google -- **Enable** (add your domain to authorized domains)
4. Create **Cloud Firestore** database (start in production mode)

### 3. Set Firestore Security Rules

In Firebase Console > Firestore > **Rules**, paste:

```javascript
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

Click **Publish**.

### 4. Configure environment variables

Copy the example file and fill in your Firebase config:

```bash
cp .env.local.example .env.local
```

Edit `.env.local` with values from Firebase Console > Project Settings > General > Your apps > Web app:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSy...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=myproject.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=myproject
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=myproject.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abc123
```

### 5. Run development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). You will be redirected to the login page.

### 6. Build for production (local test)

```bash
npm run build
npm start
```

---

## Firestore Data Model

```
users/
  {userId}/
    habits/
      {habitId}/
        title: string
        note: string | null
        icon: string
        color: string
        is_archived: boolean
        created_at: timestamp
        updated_at: timestamp
    cells/
      {habitId:yyyy-MM-dd}/
        status: "done" | "flagged" | "empty"
        note: string | null
```

Each user's data is fully isolated under `users/{userId}/`.

---

## Deploy to Vercel

### Option A: Deploy via Vercel Dashboard (Recommended)

**Step 1 -- Push code to GitHub**

```bash
git init
git add .
git commit -m "Initial commit: HabitFlow dashboard"
git remote add origin https://github.com/<your-username>/dashboard-user.git
git branch -M main
git push -u origin main
```

**Step 2 -- Import project on Vercel**

1. Go to [vercel.com/new](https://vercel.com/new)
2. Click **Import** next to your GitHub repository
3. Vercel auto-detects Next.js -- no changes needed for build settings:
   - Framework Preset: **Next.js**
   - Build Command: `npm run build`
   - Output Directory: `.next`

**Step 3 -- Add environment variables**

On the Vercel import page, expand **Environment Variables** and add all six:

| Key                                        | Value                          |
| ------------------------------------------ | ------------------------------ |
| `NEXT_PUBLIC_FIREBASE_API_KEY`             | `AIzaSy...`                    |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`         | `myproject.firebaseapp.com`    |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID`          | `myproject`                    |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`      | `myproject.firebasestorage.app`|
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | `123456789`                    |
| `NEXT_PUBLIC_FIREBASE_APP_ID`              | `1:123456789:web:abc123`       |

**Step 4 -- Deploy**

Click **Deploy**. Vercel will build and assign a URL like `https://dashboard-user-xxx.vercel.app`.

**Step 5 -- Update Firebase authorized domains**

1. Firebase Console > Authentication > Settings > **Authorized domains**
2. Add your Vercel domain: `dashboard-user-xxx.vercel.app`
3. If using custom domain later, add that too

### Option B: Deploy via Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy (first time -- will prompt for project setup)
vercel

# Set environment variables
vercel env add NEXT_PUBLIC_FIREBASE_API_KEY
vercel env add NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
vercel env add NEXT_PUBLIC_FIREBASE_PROJECT_ID
vercel env add NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET
vercel env add NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
vercel env add NEXT_PUBLIC_FIREBASE_APP_ID

# Production deploy
vercel --prod
```

---

## Post-Deploy Checklist

- [ ] Verify login works with email/password
- [ ] Verify Google sign-in works (authorized domain added)
- [ ] Create a habit and check Firestore Console for data
- [ ] Toggle cells and verify persistence after page refresh
- [ ] Test language switch (vi/en)
- [ ] Test dark mode toggle
- [ ] Test on mobile viewport

---

## Custom Domain (Optional)

1. Vercel Dashboard > Project > Settings > **Domains**
2. Add your domain (e.g. `habits.yourdomain.com`)
3. Configure DNS as instructed by Vercel (CNAME or A record)
4. Add the custom domain to Firebase Authorized Domains
5. Vercel provisions SSL automatically

---

## Available Scripts

| Command         | Description                        |
| --------------- | ---------------------------------- |
| `npm run dev`   | Start dev server (Turbopack)       |
| `npm run build` | Production build                   |
| `npm start`     | Start production server            |
| `npm run lint`  | Run ESLint                         |

---

## License

Private project. All rights reserved.
