# ResumeIQ — AI-Powered Resume Analyzer

A full-stack SaaS application that analyzes resumes against job descriptions using AI, providing ATS match scores and actionable feedback.

## 🚀 Live Demo
[Coming soon after deployment]

## ✨ Features
- Upload resume (PDF) and paste job description
- AI-powered ATS match score (0-100%)
- Identifies strengths, skill gaps, and suggestions
- User authentication with Google/Email
- Analysis history saved per user
- Responsive dark UI

## 🛠️ Tech Stack
- **Frontend:** Next.js 16, Tailwind CSS
- **Backend:** Next.js API Routes
- **Database:** PostgreSQL (Neon) + Prisma ORM
- **Auth:** Clerk
- **AI:** Groq (Llama 3.3 70B)
- **PDF Parsing:** unpdf

## 🏃 Running Locally
1. Clone the repo
2. Install dependencies: `npm install`
3. Add environment variables in `.env.local`:
   - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
   - `CLERK_SECRET_KEY`
   - `GROQ_API_KEY`
   - `DATABASE_URL`
4. Push database schema: `npx prisma db push`
5. Run: `npm run dev`