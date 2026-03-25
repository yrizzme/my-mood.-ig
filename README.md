# mood.

A Pinterest-style web app for saving and organizing inspiration, deployed at **mood.yahyarizmi.com**.

## Features

- **Pin Creation**: Upload images or use external photo links
- **Board Management**: Create, organize, and manage your boards
- **Masonry Grid**: Beautiful responsive masonry layout for pins
- **Infinite Scroll**: Lazy loading for seamless browsing
- **User Profiles**: Follow users, view their pins and boards
- **Threaded Comments**: Engage with comments on pins
- **Dark Mode**: Light, Dark, and OLED theme options
- **Authentication**: Email/password + GitHub + Google OAuth

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Styling**: TailwindCSS
- **Database**: Supabase
- **Auth**: Supabase Auth
- **Storage**: Supabase Storage
- **Deployment**: Vercel
- **Language**: TypeScript

## Local Development

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.local.example .env.local
# Edit .env.local with your Supabase credentials

# Run development server
npm run dev
```

## Deployment to Vercel

### 1. Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/mood.git
git push -u origin main
```

### 2. Import to Vercel
1. Go to [vercel.com](https://vercel.com) → "Add New" → "Project"
2. Import your GitHub repository
3. Framework: Next.js (auto-detected)

### 3. Configure Domain
1. In Vercel project → Settings → Domains
2. Add `mood.yahyarizmi.com`
3. Add DNS record at your DNS provider:
   - Type: `CNAME`
   - Name: `mood`
   - Value: `cname.vercel-dns.com`

### 4. Environment Variables
In Vercel → Settings → Environment Variables:
```
NEXT_PUBLIC_SUPABASE_URL = https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY = your-anon-key
```

### 5. Supabase Configuration
1. Go to Authentication → URL Configuration:
   - Site URL: `https://mood.yahyarizmi.com`
   - Redirect URLs: `https://mood.yahyarizmi.com/auth/callback`

2. Enable OAuth providers if needed:
   - GitHub: [github.com/settings/developers](https://github.com/settings/developers)
   - Google: [console.cloud.google.com](https://console.cloud.google.com)

### 6. Deploy
Click "Deploy" — Vercel auto-deploys on every push to `main`.

## Project Structure

```
mood/
├── app/                    # Next.js App Router pages
│   ├── auth/callback/     # OAuth callback handler
│   ├── boards/            # Board pages
│   ├── pins/create/       # Pin creation
│   ├── profile/           # User profile pages
│   ├── login/             # Login page
│   ├── signup/            # Signup page
│   ├── settings/          # User settings
│   └── page.tsx           # Home page
├── components/
│   ├── ui/                # Reusable UI components
│   ├── layout/            # Navbar, Footer
│   ├── pins/              # Pin-related components
│   └── boards/            # Board-related components
├── lib/
│   ├── hooks/             # Custom React hooks
│   ├── supabase/          # Supabase clients
│   ├── types.ts           # TypeScript types
│   └── utils.ts           # Utility functions
├── public/                # Static assets
└── supabase/
    └── schema.sql         # Database schema
```

## Database Setup

1. Create project at [supabase.com](https://supabase.com)
2. Run `supabase/schema.sql` in SQL Editor
3. Create storage buckets: `avatars`, `pins`, `covers` (set all to Public)

## License

MIT
