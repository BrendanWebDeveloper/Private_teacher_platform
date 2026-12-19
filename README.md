# Be Bilingual with Brendan

A web app for an independent English (ESL) teacher to run private lessons in one place.
Students create an account and book one-to-one lessons; the teacher sets their weekly
availability and sees who booked what.

> Status: early foundation (accounts and booking). See the [roadmap](#roadmap).

## Features

**Students**
- Sign up and log in (email + password). Their time zone is detected automatically.
- See open lesson times for the next 4 weeks, **in their own local time**.
- Book a lesson with an optional note ("I want to practise for a job interview").
- See upcoming and past lessons; cancel up to 24 hours before.
- Join the lesson's **video classroom** in the browser (camera/mic check, screen share, chat).

**Teacher**
- Set a weekly schedule (e.g. Mon–Fri 09:00–13:00), in their own time zone.
- See all upcoming lessons with the student's name, email and note.
- Cancel any lesson.
- Teach in the same video classroom, with moderator rights in the room.

**Under the hood**
- Times are stored in UTC; availability is stored as wall-clock times in the teacher's
  time zone, so "09:00" stays 09:00 across daylight-saving changes.
- Double-booking is prevented: each booking re-checks the slot inside a write transaction.
- Video runs on [LiveKit](https://livekit.io). Each lesson has its own private room. The server
  issues a join token only to that lesson's student and teacher, only while the classroom is open
  (15 minutes before to 30 minutes after), and the token expires when the classroom closes.
- Booking rules (lesson length, minimum notice, booking window, cancellation notice) live in
  [`src/lib/booking-rules.ts`](src/lib/booking-rules.ts).

## Tech stack

| | |
|---|---|
| Framework | [Next.js 16](https://nextjs.org) (App Router, Server Actions, Cache Components), React 19, TypeScript |
| Styling | Tailwind CSS 4 |
| Database | SQLite via [libSQL](https://github.com/tursodatabase/libsql) + [Drizzle ORM](https://orm.drizzle.team) (works locally as a file, or hosted on Turso) |
| Auth | Hand-rolled: bcrypt password hashes, random session tokens stored hashed (SHA-256) in the database, `httpOnly` cookies |
| Video | LiveKit (`livekit-server-sdk` for tokens, `@livekit/components-react` for the room UI) |
| Validation | Zod |
| Dates | Luxon |
| Tests | Vitest |

## Getting started

Requires Node.js 20+.

```bash
npm install
cp .env.example .env      # then edit the TEACHER_* values
npm run setup             # creates local.db and the teacher account
npm run dev
```

Open http://localhost:3000.

### Video classroom

The classroom needs a LiveKit server. Either:

- **LiveKit Cloud** (free tier): create a project at https://cloud.livekit.io and put its URL, API key
  and secret in `LIVEKIT_URL`, `LIVEKIT_API_KEY` and `LIVEKIT_API_SECRET` in `.env`; or
- **Locally:** install `livekit-server` (https://docs.livekit.io/home/self-hosting/local/) and run
  `livekit-server --dev`. The defaults in `.env.example` already point at it.

- **Teacher:** log in with `TEACHER_EMAIL` / `TEACHER_PASSWORD` from `.env`.
  A new teacher gets a default Mon–Fri schedule you can edit under **Availability**.
- **Student:** use **Sign up**. Public sign-up always creates student accounts.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` / `npm start` | Production build / server |
| `npm test` | Unit tests (scheduling, validation) |
| `npm run lint` / `npm run typecheck` | ESLint / TypeScript |
| `npm run db:generate` | Create a migration after editing `src/db/schema.ts` |
| `npm run db:migrate` | Apply migrations |
| `npm run db:seed` | Create or update the teacher account from `.env` |
| `npm run db:studio` | Browse the database in Drizzle Studio |

## Project structure

```
src/
  app/
    actions/          Server Actions: auth, bookings, availability
    book/             Student: pick a time and book
    dashboard/        Upcoming and past lessons (both roles)
    lessons/[id]/classroom/  Video classroom for one lesson
    teacher/availability/  Teacher: weekly schedule
    login/, register/
  components/         UI building blocks and forms
  db/                 Drizzle schema and client
  lib/
    scheduling.ts     Pure slot generation (time zones, DST, conflicts) + tests
    booking-rules.ts  Lesson length, notice periods, booking window
    livekit.ts        LiveKit join tokens
    session.ts        Session cookies and lookup
    dal.ts            Data Access Layer: getCurrentUser / requireUser / requireRole
    queries.ts        Database reads
    validation.ts     Zod schemas for every form
drizzle/              SQL migrations
scripts/seed.mts      Teacher account seed
```

## Roadmap

- [x] Video classroom per lesson (LiveKit)
- [ ] Classroom extras: shared whiteboard, lesson recording, in-class notes
- [ ] Email confirmations and reminders
- [ ] Payments and lesson packages (Stripe)
- [ ] Lesson notes, homework and shared materials
- [ ] Teacher settings page (lesson length, prices, time off / blocked dates)
- [ ] Student profile: level (A1–C2), goals, time zone change
- [ ] Password reset and email verification
- [ ] Rate limiting on login and sign-up
- [ ] Calendar (week) view and iCal export
- [ ] End-to-end tests (Playwright) and CI
- [ ] Deployment (Vercel + Turso)
