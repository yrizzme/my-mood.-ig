# Deployment Checklist: mood.yahyarizmi.com

## Pre-requisites
- [ ] GitHub account
- [ ] Vercel account (connected to GitHub)
- [ ] Supabase account

---

## Step 1: Supabase Setup

### 1.1 Create Project
1. Go to https://supabase.com/dashboard
2. Click "New Project"
3. Name: `mood`
4. Set strong database password
5. Region: Choose closest to you

### 1.2 Get API Keys
1. Go to Settings → API
2. Copy:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### 1.3 Run Database Schema
1. Go to SQL Editor → New Query
2. Paste contents of `supabase/schema.sql`
3. Click "Run"

### 1.4 Create Storage Buckets
1. Go to Storage → New Bucket
2. Create three buckets (set all to Public):
   - `avatars`
   - `pins`
   - `covers`

### 1.5 Run Storage Setup
1. Go to SQL Editor → New Query
2. Paste contents of `supabase/storage-setup.sql`
3. Click "Run"

### 1.6 Configure Auth Redirects
1. Go to Authentication → URL Configuration
2. Set:
   - Site URL: `https://mood.yahyarizmi.com`
   - Redirect URLs: `https://mood.yahyarizmi.com/auth/callback`

---

## Step 2: Vercel Setup

### 2.1 Push to GitHub
```bash
cd "/Users/yahyar/Documents/my-mood.-ig"
git init
git add .
git commit -m "Initial commit: mood."
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/mood.git
git push -u origin main
```

### 2.2 Import to Vercel
1. Go to https://vercel.com/new
2. Import your GitHub repo
3. Framework: Next.js (auto-detected)

### 2.3 Add Environment Variables
In Vercel project → Settings → Environment Variables:
```
NEXT_PUBLIC_SUPABASE_URL = https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY = your-anon-key
NEXT_PUBLIC_SITE_URL = https://mood.yahyarizmi.com
```

### 2.4 Add Custom Domain
1. Go to Settings → Domains
2. Add: `mood.yahyarizmi.com`
3. Vercel will show DNS record to add

### 2.5 Configure DNS
At your DNS provider (where yahyarizmi.com DNS is managed):
```
Type: CNAME
Name: mood
Value: cname.vercel-dns.com
TTL: Auto
```

### 2.6 Deploy
Click "Deploy" or push to main branch.

---

## Step 3: Verify Deployment

- [ ] Visit https://mood.yahyarizmi.com
- [ ] Test signup/login
- [ ] Test creating a board
- [ ] Test uploading a pin
- [ ] Test OAuth (GitHub/Google if enabled)

---

## Troubleshooting

### "Invalid API key" error
- Verify environment variables in Vercel match Supabase settings

### OAuth not redirecting
- Check Authentication → URL Configuration in Supabase
- Ensure domain matches exactly

### Images not loading
- Check storage buckets are set to Public
- Verify storage policies exist

### Build failed
- Check Vercel build logs
- Ensure all environment variables are set
