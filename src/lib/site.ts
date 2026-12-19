/**
 * Site-wide copy. Edit the text here to change what the homepage says;
 * the page layout lives in src/app/page.tsx.
 */
export const SITE = {
  name: "Be Bilingual with Brendan",
  shortName: "Be Bilingual",
  monogram: "BB",
  teacherFirstName: "Brendan",
  tagline: "Private English classes online, one to one.",
  description:
    "Speak English with confidence. Live one-to-one classes with Brendan, built around your goals and booked at times that suit you.",
} as const;

export const CLASS_TYPES = [
  {
    title: "Conversation",
    body: "Build fluency and confidence by talking about real topics. Learn the natural phrases people actually use.",
    for: "Every level, from A2",
  },
  {
    title: "Business English",
    body: "Meetings, presentations, emails and interviews. Practise the situations you face at work.",
    for: "Professionals",
  },
  {
    title: "Exam preparation",
    body: "Focused practice for Cambridge, IELTS or TOEFL: speaking tasks, writing feedback and exam strategy.",
    for: "B1 and above",
  },
  {
    title: "Grammar & foundations",
    body: "Clear explanations and lots of practice, so the rules finally make sense and you can use them.",
    for: "Beginners and anyone filling gaps",
  },
] as const;

export const ABOUT = {
  heading: "Hi, I'm Brendan",
  paragraphs: [
    "I teach English as a second language, and private classes are where I see students make the biggest jumps. Every class is just you and me, so we spend the time on what you need, not on a textbook's plan.",
    "We'll talk a lot. I correct the mistakes that matter, explain why, and give you language you can use the same day.",
  ],
} as const;

export const FAQ = [
  {
    q: "Do I need to install anything?",
    a: "No. Classes happen in a video classroom right in your browser. You just need a camera, a microphone and a stable internet connection.",
  },
  {
    q: "What level do I need to be?",
    a: "Any level. In the first class we'll find your level and agree on goals, then each class builds on the last.",
  },
  {
    q: "How do I book?",
    a: "Create a free account, choose a time from the calendar, and you're booked. Times are shown in your own time zone.",
  },
] as const;
