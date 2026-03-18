# SeedVault Deployment Guide

## Step 1 — Supabase Setup
1. Create an account at `supabase.com`.
2. Create a new project.
3. Go to `Settings -> Database`.
4. Copy the transaction pooler connection string into `DATABASE_URL`.
5. Copy the direct connection string into `DIRECT_URL`.
6. Run `npx prisma db push`.
7. Run `npm run db:seed`.

## Step 2 — Cloudinary Setup
1. Create an account at `cloudinary.com`.
2. Open the dashboard.
3. Copy Cloud Name, API Key, and API Secret.
4. Create an unsigned preset named `seedvault_kyc`.
5. Create an unsigned preset named `seedvault_products`.

## Step 3 — Razorpay Setup
1. Create an account at `razorpay.com`.
2. Complete business KYC.
3. Go to `Settings -> API Keys`.
4. Generate a key pair.
5. Copy Key ID to `RAZORPAY_KEY_ID` and `NEXT_PUBLIC_RAZORPAY_KEY_ID`.
6. Copy Key Secret to `RAZORPAY_KEY_SECRET`.
7. Enable UPI, cards, and net banking.

## Step 4 — Resend Setup
1. Create an account at `resend.com`.
2. Add and verify your sending domain.
3. Create an API key.
4. Verify the sender address used by SeedVault.

## Step 5 — Vercel Deployment
1. Push the code to GitHub.
2. Create a new project in `vercel.com`.
3. Import the GitHub repository.
4. Add all environment variables from `.env.production`.
5. Set region to Mumbai (`bom1`).
6. Deploy.

## Step 6 — Domain Setup
1. Buy a domain from your registrar.
2. Add the domain in `Vercel -> Settings -> Domains`.
3. Apply the DNS records shown by Vercel.
4. Wait for propagation.
5. Update `NEXTAUTH_URL` to `https://yourdomain.com`.
6. Redeploy.

## Step 7 — Post Deployment
1. Test buyer registration end to end.
2. Test KYC upload to Cloudinary.
3. Place a test order with Razorpay test keys.
4. Confirm emails are sent through Resend.
5. Verify invoice PDF download works.
6. Switch Razorpay to live keys after validation.
7. Create the first admin via `/setup` if needed.
