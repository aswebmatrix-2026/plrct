# Pt. L.R. College of Technology — Deployment & Maintenance

## Requirements
- Node.js 20.9+ (Node.js 22 LTS recommended)
- npm
- MongoDB database
- Cloudinary account (uploads)
- SMTP credentials (OTP, admission and ID-card emails)

## Local setup
1. Copy `.env.example` to `.env.local`.
2. Add valid MongoDB, NextAuth, Cloudinary and SMTP credentials to `.env.local`.
3. Install the exact dependencies from the lockfile:
   ```bash
   npm ci
   ```
4. Start locally:
   ```bash
   npm run dev
   ```
5. Verify production compilation before deploying:
   ```bash
   npm run build
   npm run start
   ```

## Vercel / production setup
- Import the project repository into Vercel.
- Set the same environment variables from `.env.example` in Project Settings → Environment Variables.
- Set `NEXTAUTH_URL` and `NEXT_PUBLIC_APP_URL` to the actual HTTPS website origin.
- Set `NEXT_PUBLIC_SITE_URL` to the canonical public website origin.
- Use a strong random `NEXTAUTH_SECRET`; do not reuse a development secret.
- Deploy only after `npm ci` and `npm run build` pass locally.
- Confirm MongoDB Atlas network access allows the deployment platform to connect.
- Confirm Cloudinary upload permissions and SMTP sender/domain authentication.
- After changing environment variables, trigger a new deployment.

## Important security notes
- `.env.local` is intentionally not included in this cleaned delivery. Restore your private values from your own original copy; never publish it or commit it.
- Rotate any API keys/passwords if the original archive or repository has ever been shared publicly.
- `.git`, `.next`, and `node_modules` are excluded from the delivery because they are local history, generated build output, and reinstallable dependencies. All application source, public assets, styles, configuration and lockfiles are retained.
- In-memory rate limits are instance-local. For reliable rate limiting across multiple serverless instances, use a shared Redis/Upstash store.

## Functional checks after deployment
- Open the public home page and all navigation destinations.
- Submit the contact form and confirm the inquiry appears only in the authenticated admin dashboard.
- Submit a test admission enquiry and verify the database record and confirmation email.
- Test OTP send/verify and student application submission using a test email.
- Test student photo, gallery image, notice PDF, syllabus PDF and placement uploads.
- Sign in to `/admin/login`; verify notices, admissions, inquiries, gallery, placements, syllabus and student application workflows.
- Verify a published notice/gallery/placement/syllabus is visible publicly and a draft remains private.
- Test the student ID-card link, PDF generation, email delivery and print action.
