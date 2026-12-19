import { ButtonLink, Card } from "@/components/ui";
import { BOOKING_RULES } from "@/lib/booking-rules";
import { SITE } from "@/lib/site";

const steps = [
  {
    title: "Create your account",
    body: "Sign up with your email. Your time zone is detected automatically.",
  },
  {
    title: "Pick a time",
    body: `See open slots for the next ${BOOKING_RULES.bookingWindowDays / 7} weeks, shown in your own local time.`,
  },
  {
    title: "Learn",
    body: `Your lesson is confirmed straight away. Plans changed? Cancel up to ${BOOKING_RULES.studentCancelNoticeHours} hours before.`,
  },
];

export default function Home() {
  return (
    <div className="space-y-16">
      <section className="max-w-2xl pt-6">
        <p className="text-sm font-medium text-brand-700">English as a second language</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
          {SITE.tagline}
        </h1>
        <p className="mt-4 text-lg text-ink-muted">
          Conversation, exam preparation or business English: book a {BOOKING_RULES.lessonMinutes}
          -minute private lesson at a time that suits you.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/register">Get started</ButtonLink>
          <ButtonLink href="/login" variant="secondary">
            I already have an account
          </ButtonLink>
        </div>
      </section>

      <section aria-labelledby="how-it-works">
        <h2 id="how-it-works" className="text-lg font-semibold text-ink">
          How it works
        </h2>
        <ol className="mt-4 grid gap-4 sm:grid-cols-3">
          {steps.map((step, i) => (
            <li key={step.title}>
              <Card className="h-full">
                <span className="text-sm font-medium text-brand-700">Step {i + 1}</span>
                <h3 className="mt-1 font-medium text-ink">{step.title}</h3>
                <p className="mt-2 text-sm text-ink-muted">{step.body}</p>
              </Card>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
