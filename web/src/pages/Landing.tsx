import { useEffect } from "react";
import { Link } from "react-router-dom";
import { PORTAL } from "../components/Layout";
import { formatDate } from "../format";
import { Icon, type IconName } from "../components/ui";

const SERVICES: { to: string; title: string; body: string; icon: IconName }[] = [
  { to: "/citizen/apply", title: "Check eligibility and apply", body: "See every rule checked against your verified documents and apply in one step.", icon: "check" },
  { to: "/citizen/upload", title: "Upload documents once", body: "Identity card, income certificate and marksheet. PNG or JPG, up to 3 MB.", icon: "upload" },
  { to: "/citizen/track", title: "Track your application", body: "See the status and the decision record for each scheme you applied to.", icon: "clock" },
  { to: "/console", title: "Officer review", body: "For officers: review uncertain cases and record decisions with reasons.", icon: "person" },
];

const NOTICES = [
  { date: "2026-11-28", title: "Demo notice: every profile, document and scheme on this portal is fictional.", tag: "Notice" },
  { date: "2026-11-27", title: "Merit Book Grant (demo scheme) is open: marks of at least 75% and family income up to ₹5,00,000.", tag: "Scheme update" },
  { date: "2026-11-26", title: "Scholarship and Fee Waiver (demo) rulesets 2026.2: date of birth now counts as identity evidence.", tag: "Scheme update" },
  { date: "2026-11-25", title: "Scheduled reset: the demo database is reset before each presentation.", tag: "Maintenance" },
];

const STEPS = [
  { n: "1", title: "Upload once", body: "The image quality is measured, then a model reads each field into a fixed form. Nothing is guessed." },
  { n: "2", title: "Verify the facts", body: "Validators, confidence checks and cross-document comparison decide which facts are verified." },
  { n: "3", title: "Reuse everywhere", body: "Every scheme checks the same verified facts against versioned rules. Uncertain cases go to an officer." },
];

const QUICK_LINKS = [
  { to: "/citizen/apply", label: "Check scheme eligibility" },
  { to: "/citizen/upload", label: "Upload a document" },
  { to: "/citizen/track", label: "Track an application" },
  { to: "/console", label: "Officer review queue" },
  { to: "/how-it-works", label: "How decisions are made" },
  { to: "/accessibility", label: "Accessibility statement" },
];

const CAN_DO = [
  { to: "/citizen/apply", text: "Check which schemes you qualify for, and apply with the documents already on file." },
  { to: "/citizen/upload", text: "Upload your identity card, income certificate and marksheet once, and see what was read." },
  { to: "/citizen/track", text: "Track each application and read the decision, rule by rule." },
  { to: "/how-it-works", text: "Learn how decisions are made, and when an officer checks a case." },
];

export function Landing() {
  useEffect(() => {
    document.title = `Home · ${PORTAL}`;
  }, []);

  return (
    <>
      <div className="border-b border-line bg-band">
        <div className="wrap grid gap-6 py-6 lg:grid-cols-[1.6fr_1fr]">
          <div>
            <h1 className="text-3xl font-bold sm:text-[2.1rem]">Welcome to the {PORTAL}</h1>
            <p className="mt-3 max-w-2xl text-lg text-ink">
              Upload your documents once. They are verified, then reused for every scheme you apply to. Clear rules decide
              eligibility, and an officer reviews every uncertain case.
            </p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <Link to="/citizen/apply" className="btn btn-primary">
                Check eligibility and apply
              </Link>
              <Link to="/help" className="btn btn-secondary">
                Read the help guide
              </Link>
            </div>
            <section aria-labelledby="can-do" className="mt-6 max-w-2xl border-t border-line pt-4">
              <h2 id="can-do" className="text-lg font-bold">
                What you can do here
              </h2>
              <ul className="mt-2 space-y-1.5">
                {CAN_DO.map((item) => (
                  <li key={item.to} className="flex gap-2">
                    <span className="mt-1.5 text-accent">
                      <Icon name="chevron" className="h-3.5 w-3.5" />
                    </span>
                    <Link to={item.to}>{item.text}</Link>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <section className="panel self-start" aria-labelledby="notices">
            <div className="panel-head">
              <h2 id="notices" className="text-lg font-bold">
                Announcements and notices
              </h2>
            </div>
            <ul className="divide-y divide-line">
              {NOTICES.map((n) => (
                <li key={n.title} className="px-4 py-3 sm:px-5">
                  <p className="text-sm text-muted">
                    <time dateTime={n.date}>{formatDate(n.date)}</time> · <span className="font-semibold">{n.tag}</span>
                  </p>
                  <p className="text-ink">{n.title}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      <div className="wrap space-y-10 py-8">
        <section aria-labelledby="services">
          <h2 id="services" className="border-b border-line pb-2 text-2xl font-bold">
            Services
          </h2>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SERVICES.map((s) => (
              <li key={s.to} className="flex flex-col border border-line border-t-4 border-t-accent bg-surface p-4">
                <span className="text-accent">
                  <Icon name={s.icon} className="h-6 w-6" />
                </span>
                <h3 className="mt-2 text-lg font-bold">
                  <Link to={s.to}>{s.title}</Link>
                </h3>
                <p className="mt-1 text-ink">{s.body}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="how" className="border border-line bg-band p-5 sm:p-6">
          <h2 id="how" className="text-2xl font-bold">
            How it works
          </h2>
          <ol className="mt-4 grid gap-6 md:grid-cols-3">
            {STEPS.map((s) => (
              <li key={s.n} className="flex gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center bg-navy text-lg font-bold text-on-navy" aria-hidden="true">
                  {s.n}
                </span>
                <div>
                  <h3 className="text-lg font-bold">
                    <span className="sr-only">Step {s.n}: </span>
                    {s.title}
                  </h3>
                  <p className="mt-1 text-ink">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-5">
            <Link to="/how-it-works">Read how decisions are made, and the limitations</Link>
          </p>
        </section>

        <div className="grid gap-6 md:grid-cols-2">
          <section className="panel" aria-labelledby="quick-links">
            <div className="panel-head">
              <h2 id="quick-links" className="text-lg font-bold">
                Quick links
              </h2>
            </div>
            <ul className="panel-body grid gap-2 sm:grid-cols-2">
              {QUICK_LINKS.map((q) => (
                <li key={q.to} className="flex items-center gap-1.5">
                  <span className="text-accent">
                    <Icon name="chevron" className="h-3.5 w-3.5" />
                  </span>
                  <Link to={q.to}>{q.label}</Link>
                </li>
              ))}
            </ul>
          </section>
          <section className="panel" aria-labelledby="help-support">
            <div className="panel-head">
              <h2 id="help-support" className="text-lg font-bold">
                Help and support
              </h2>
            </div>
            <div className="panel-body space-y-2">
              <p>
                New to the portal? The <Link to="/help">Help and FAQs</Link> page explains documents, file types and what each
                status means.
              </p>
              <p>
                For accessibility needs, read the <Link to="/accessibility">accessibility statement</Link>. Use the text size and
                high contrast controls at the top of every page.
              </p>
              <p className="text-sm text-muted">
                This is a fictional demonstration. <Link to="/contact">Contact details</Link> are for illustration only.
              </p>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
