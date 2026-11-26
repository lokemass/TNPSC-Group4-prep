# TNPSC SMART PREP – Your Personal AI Exam Coach

**Tagline:** *Learn Smart. Practise Daily. Crack TNPSC.*

A production-ready, bilingual (Tamil, English, and Tamil + English) examination preparation platform engineered for beginners preparing for the **Tamil Nadu Public Service Commission (TNPSC) Group 4 Combined Civil Services Examination-IV**.

---

## 1. Official TNPSC Group 4 Examination Scheme

- **Total Questions:** 200 Objective MCQs
- **Total Marks:** 300 Marks (1.5 Marks per question, 0 Negative Marking)
- **Duration:** 3 Hours (180 Minutes)
- **Part A – Tamil Eligibility-cum-Scoring Test (General Tamil):** 100 Questions (150 Marks, 7 Official Units; minimum 40% = 60 marks required for Part B evaluation)
- **Part B – General Studies:** 75 Questions (112.5 Marks, 6 Official Units)
- **Part B – Aptitude & Mental Ability:** 25 Questions (37.5 Marks, 14 Official Topics)

---

## 2. Core Functional Modules

1. **Student Dashboard**: Displays live exam countdown, daily study plan checklist, syllabus completion percentage, learning streak, subject-wise readiness, weak/strong topics, upcoming spaced repetition tasks, and 8 quick-access cards.
2. **Official TNPSC Group 4 Syllabus Explorer**: Navigate `Subject → Unit → Chapter → Lesson → Practice Test` across all 7 General Tamil units, 6 General Studies units, and 14 Aptitude topics.
3. **13-Part Daily Lesson Engine**: Includes Tamil & English explanations, beginner-friendly summaries, high-yield facts, worked examples, personalities/dates, memory tricks, downloadable PDF study notes, bookmarking, completion tracking, and embedded practice MCQs.
4. **Server-Side Gemini AI Tamil Tutor**: Powered by `@google/genai` on the backend (`server.ts`), providing bilingual explanations, short notes, memory tricks, and clearly labelled AI-generated practice questions without exposing API keys in the browser.
5. **MCQ Practice Engine & Verified PYQ Archive**: Strictly separates Admin-Verified Official Previous-Year Questions (PYQs) from AI-assisted practice questions.
6. **Automatic Mistake Notebook**: Automatically logs every incorrect answer with selected option, correct option, topic, mistake frequency counter, and recommended remediation lesson. Supports custom retry quizzes.
7. **Full-Length OMR Examination Simulator**: Supports both the full 200-question (300-mark, 180-minute) OMR exam and a 25-question Rapid Diagnostic OMR mode with Mark for Review, Clear Response, OMR Palette, and full post-submission scorecard.
8. **Smart Study Planner & Spaced Repetition**: Configurable 30/60/90-day study plans, default 120-minute daily breakdown (30m GS, 25m Tamil, 25m Aptitude, 20m MCQ, 10m Revision, 10m Current Affairs), automatic rearrangement of missed study days without dropping unfinished lessons, and 1-3-7-14-30 day spaced repetition intervals.
9. **Verified Current Affairs, Recharts Analytics & Admin CMS**: Dated current affairs with source attribution and PDF export, interactive Recharts visualisations, and RBAC-protected Admin CMS.

---

## 3. Local Setup & Google AI Studio Configuration

### Environment Variables (`.env`)
Copy `.env.example` to `.env` and configure:
- `GEMINI_API_KEY`: Configured via the **Settings > Secrets** panel in Google AI Studio.
- `GEMINI_MODEL`: Defaults to `gemini-3.8-flash`.
- `MONGODB_URI`: MongoDB Atlas connection string (`mongodb+srv://...`). When omitted in preview environments, the server automatically persists all 19 collections to `data/tnpsc_store.json` with identical Mongoose schema structures.
- `JWT_SECRET`: Secret key for signing authentication tokens.

### Commands
```bash
# Install dependencies
npm install

# Run unit tests for scoring, mistake notebook, spaced repetition & study planner
npx --yes tsx --test src/utils/examEngine.test.ts

# Start full-stack development server on port 3000
npm run dev

# Build for production
npm run build
npm start
```

---

## 4. License

This project was created using **Google AI Studio** and is licensed under the **Apache License 2.0** — see the [LICENSE](./LICENSE) file for details. Usage of the Gemini API (`@google/genai`) is subject to Google's [Gemini API Additional Terms of Service](https://ai.google.dev/gemini-api/terms).
