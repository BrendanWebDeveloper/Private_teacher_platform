import type { ReactNode } from "react";
import { ButtonLink } from "@/components/ui";
import { BOOKING_RULES } from "@/lib/booking-rules";
import { ABOUT, CLASS_TYPES, FAQ, SITE } from "@/lib/site";

const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];

export default function Home() {
  const steps = [
    {
      title: "Book a time",
      body: `Pick a ${BOOKING_RULES.lessonMinutes}-minute class from the calendar, shown in your local time. Tell me what you'd like to work on.`,
    },
    {
      title: "Join the classroom",
      body: "When it's time, press Join class. The video classroom opens in your browser, with nothing to download.",
    },
    {
      title: "Speak, practise, improve",
      body: "We talk, I correct and explain, and you leave with new language and a clear next step.",
    },
  ];

  return (
    <div className="space-y-24 pb-8">
      <Hero />

      <Section id="classes" eyebrow="Classes" title="Classes built around your goals">
        <ul className="grid gap-4 sm:grid-cols-2">
          {CLASS_TYPES.map((c) => (
            <li key={c.title} className="rounded-xl border border-line bg-surface p-6">
              <h3 className="text-lg font-semibold text-ink">{c.title}</h3>
              <p className="mt-2 text-ink-muted">{c.body}</p>
              <p className="mt-4 text-sm font-medium text-brand-700">{c.for}</p>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap items-center gap-2 text-sm text-ink-muted">
          <span>All levels welcome:</span>
          {LEVELS.map((l) => (
            <span key={l} className="rounded-md border border-line bg-surface px-2 py-0.5 font-medium tabular-nums text-ink">
              {l}
            </span>
          ))}
        </div>
      </Section>

      <Section id="how-it-works" eyebrow="How it works" title="From booking to speaking in three steps">
        <ol className="grid gap-6 sm:grid-cols-3">
          {steps.map((step, i) => (
            <li key={step.title}>
              <span className="grid size-10 place-items-center rounded-full bg-brand-600 font-semibold text-white">
                {i + 1}
              </span>
              <h3 className="mt-4 font-semibold text-ink">{step.title}</h3>
              <p className="mt-2 text-ink-muted">{step.body}</p>
            </li>
          ))}
        </ol>
      </Section>

      <section aria-labelledby="about" className="grid items-center gap-10 rounded-2xl bg-brand-900 p-8 text-white sm:p-12 md:grid-cols-[auto_1fr]">
        <div
          aria-hidden
          className="grid size-32 place-items-center rounded-full bg-brand-600 text-4xl font-semibold ring-8 ring-white/10"
        >
          {SITE.teacherFirstName[0]}
        </div>
        <div>
          <h2 id="about" className="text-2xl font-semibold tracking-tight">
            {ABOUT.heading}
          </h2>
          {ABOUT.paragraphs.map((p) => (
            <p key={p} className="mt-3 max-w-prose text-brand-100">
              {p}
            </p>
          ))}
        </div>
      </section>

      <Section id="faq" eyebrow="Questions" title="Good to know">
        <dl className="divide-y divide-line rounded-xl border border-line bg-surface">
          {[
            ...FAQ,
            {
              q: "What if I can't make it?",
              a: `No problem. Cancel from your dashboard up to ${BOOKING_RULES.studentCancelNoticeHours} hours before the class.`,
            },
          ].map((item) => (
            <div key={item.q} className="p-6">
              <dt className="font-medium text-ink">{item.q}</dt>
              <dd className="mt-2 text-ink-muted">{item.a}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <section className="text-center">
        <h2 className="text-3xl font-semibold tracking-tight text-ink">Ready for your first class?</h2>
        <p className="mx-auto mt-3 max-w-md text-ink-muted">
          Create a free account and choose a time that works for you.
        </p>
        <div className="mt-6 flex justify-center">
          <ButtonLink href="/register" className="px-6 py-3 text-base">
            Book your first class
          </ButtonLink>
        </div>
      </section>
    </div>
  );
}

function Hero() {
  return (
    <section className="grid items-center gap-12 pt-4 md:grid-cols-[1.2fr_1fr]">
      <div>
        <p className="text-sm font-medium tracking-wide text-brand-700 uppercase">{SITE.tagline}</p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight text-ink sm:text-6xl">
          Be bilingual
          <span className="block text-brand-600">with Brendan.</span>
        </h1>
        <p className="mt-6 max-w-lg text-lg text-ink-muted">{SITE.description}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/register" className="px-5 py-3 text-base">
            Book your first class
          </ButtonLink>
          <ButtonLink href="#classes" variant="secondary" className="px-5 py-3 text-base">
            See the classes
          </ButtonLink>
        </div>
      </div>
      <ClassPreview />
    </section>
  );
}

/** A small illustration of the product: an upcoming class card. */
function ClassPreview() {
  return (
    <div aria-hidden className="relative mx-auto w-full max-w-sm">
      <div className="absolute -inset-2 -z-10 rotate-2 rounded-3xl bg-brand-100 sm:-inset-4 sm:rotate-3" />
      <div className="rounded-2xl border border-line bg-surface p-6 shadow-lg shadow-brand-900/5">
        <p className="text-xs font-medium tracking-wide text-ink-faint uppercase">Your next class</p>
        <p className="mt-2 text-lg font-semibold text-ink">Conversation practice</p>
        <p className="text-ink-muted">Tuesday · 18:00 – 19:00</p>
        <div className="mt-5 aspect-video rounded-xl bg-brand-900 p-3">
          <div className="flex h-full items-end justify-between">
            <span className="rounded bg-black/30 px-2 py-0.5 text-xs text-white">Brendan</span>
            <span className="grid h-1/3 w-1/4 place-items-center rounded-lg bg-brand-600 text-xs text-white ring-2 ring-white/20">
              You
            </span>
          </div>
        </div>
        <div className="mt-5 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-sm text-ink-muted">
            <span className="size-2 rounded-full bg-emerald-500" /> Classroom open
          </span>
          <span className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white">Join class</span>
        </div>
      </div>
    </div>
  );
}

function Section({
  id,
  eyebrow,
  title,
  children,
}: {
  id: string;
  eyebrow: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-8">
      <p className="text-sm font-medium text-brand-700">{eyebrow}</p>
      <h2 id={`${id}-title`} className="mt-1 mb-8 text-3xl font-semibold tracking-tight text-ink">
        {title}
      </h2>
      {children}
    </section>
  );
}
