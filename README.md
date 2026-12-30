# About This Application

**Developer:** Angel Laxamana

Developed and submitted to VAA Philippines as part of the technical assessment for the **Junior Software Developer** position.

This application is a small equipment request site built using **Vercel** and **Supabase**, following the requirements outlined in the candidate assessment brief provided on December 28, 2026.

**Live Site:** https://small-equipment-request-app.vercel.app/

## What It Does

Employees can request company equipment, and the admin manages the requests.

**Employee**

* Sign up and log in
* Create and cancel requests
* View request status and equipment currently held

**Admin**

* View a summary of equipment, employees, and requests
* Approve, reject, and mark requests as returned
* Add, edit, and delete equipment
* View and search employees and equipment

## Built With

* Next.js
* Supabase (database and login)
* Tailwind CSS and shadcn/ui
* Vercel

## Registered Users

| Email | Role |
|---|---|
| admin@example.com | Admin |
| juan@example.com | Employee |
| maria@example.com | Employee |
| paolo@example.com | Employee |

**Password:** 123456

## How to Run

1. Install the packages: `npm install`
2. Create a `.env.local` file:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your_project_url
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_publishable_key
   ```
3. Set up the database: `npx supabase link`, then `npx supabase db push`
4. Start the app: `npm run dev`

A new database starts empty, so you need to add users and equipment first.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!