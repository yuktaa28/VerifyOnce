import { useEffect, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { DEPARTMENT, PORTAL } from "../components/Layout";
import { useSystem } from "../components/status";
import { PageHeader } from "../components/ui";
import { LIMITATIONS } from "./HowItWorks";

function InfoPage({ title, lead, children }: { title: string; lead?: string; children: ReactNode }) {
  useEffect(() => {
    document.title = `${title} · ${PORTAL}`;
  }, [title]);
  return (
    <>
      <PageHeader crumbs={[{ label: title }]} title={title}>
        {lead}
      </PageHeader>
      <div className="wrap prose-page py-6">{children}</div>
    </>
  );
}

export function Help() {
  const { status } = useSystem();
  return (
    <InfoPage title="Help and FAQs" lead="How to use the portal, and what each label and status means.">
      <h2>Getting started</h2>
      <ol>
        <li>
          Open <Link to="/citizen">Citizen services</Link> and choose a synthetic profile, or start a new one.
        </li>
        <li>
          <Link to="/citizen/upload">Upload documents</Link>: an identity card, an income certificate and a marksheet. You can use a
          sample document instead of your own file.
        </li>
        <li>
          <Link to="/citizen/apply">Apply for schemes</Link>. Each result shows every rule, the value found, and the document it came
          from.
        </li>
        <li>
          <Link to="/citizen/track">Track your applications</Link> to see each decision record and its history.
        </li>
      </ol>

      <h2>Which files can I upload?</h2>
      <p>
        PNG or JPG images only, up to 3 MB. PDF, GIF, WEBP and other files are refused with a message. Never upload real documents:
        this portal is a demonstration with synthetic data only.
      </p>
      {status?.public_demo ? (
        <p>On this public demo, only the sample documents can be uploaded unless you have the demo PIN.</p>
      ) : null}

      <h2>What do the source labels mean?</h2>
      <ul>
        <li>
          <strong>live · model</strong>: the model read the image at upload time.
        </li>
        <li>
          <strong>cache · model</strong>: the model read this exact file in an earlier real run, and the stored reply was replayed. No
          model ran for this upload.
        </li>
        <li>
          <strong>seed fixture · no model</strong>: the values were loaded from the demo's seed data. No model ran.
        </li>
      </ul>

      <h2>Why was my application sent to an officer?</h2>
      <p>
        When evidence is missing, unreadable, blurry, below the confidence cutoff or different across documents, the rules do not
        guess. An officer checks the evidence and records a decision with a reason. You can follow it under{" "}
        <Link to="/citizen/track">Track your applications</Link>.
      </p>

      <h2>What do the statuses mean?</h2>
      <ul>
        <li>
          <strong>Decided automatically</strong>: every rule could be checked with verified evidence.
        </li>
        <li>
          <strong>Awaiting officer decision</strong>: the case is in the officer review queue.
        </li>
        <li>
          <strong>Decided by officer</strong>: an officer approved, rejected or overrode the rules, with a typed reason.
        </li>
      </ul>

      <h2>For officers</h2>
      <p>
        Enter your name in <strong>Officer details</strong> on the <Link to="/console">Officer console</Link>. On the public demo,
        actions also need the demo PIN. Approve is blocked while flagged evidence is unresolved.
      </p>

      <h2>Still need help?</h2>
      <p>
        See <Link to="/contact">Contact</Link> (fictional) and the <Link to="/accessibility">accessibility statement</Link>.
      </p>
    </InfoPage>
  );
}

export function Accessibility() {
  return (
    <InfoPage title="Accessibility statement" lead={`How the ${PORTAL} aims to be usable by everyone.`}>
      <h2>Our aim</h2>
      <p>
        This demonstration portal aims to meet the Web Content Accessibility Guidelines (WCAG) 2.1 at level AA, and follows patterns
        from open government design systems.
      </p>
      <h2>What you can do</h2>
      <ul>
        <li>Change the text size with A-, A and A+ at the top of every page.</li>
        <li>Switch on high contrast (white and yellow on black) at the top of every page.</li>
        <li>Use "Skip to main content" to jump past the navigation.</li>
        <li>Use every feature with a keyboard alone; focus is always visible.</li>
        <li>Zoom to 200% or use a screen as narrow as 320 pixels without scrolling sideways.</li>
      </ul>
      <h2>How we built it</h2>
      <ul>
        <li>Page landmarks (header, navigation, main content, footer), one main heading per page, and a breadcrumb trail.</li>
        <li>Every form control has a visible label, and required fields are marked.</li>
        <li>Statuses are always shown as text with an icon, never by colour alone.</li>
        <li>Text and controls meet AA contrast in both colour modes.</li>
      </ul>
      <h2>Known limitations</h2>
      <ul>
        <li>Wide tables scroll inside their own box on small screens.</li>
        <li>Only English is available. Other languages are listed but disabled in this demo.</li>
      </ul>
      <h2>Feedback</h2>
      <p>
        This is a fictional demonstration, so feedback is not monitored. See <Link to="/contact">Contact</Link>.
      </p>
    </InfoPage>
  );
}

export function Privacy() {
  return (
    <InfoPage title="Privacy and responsible use" lead="What this demonstration does with data, and its limits.">
      <h2>Synthetic data only</h2>
      <p>
        Every person, document and scheme on this portal is fictional. <strong>Never upload real personal data or real identity
        documents.</strong>
      </p>
      <h2>What is stored</h2>
      <ul>
        <li>The documents you upload, the fields read from them, and their checks, in the demo database.</li>
        <li>Applications, decisions and an append-only audit history with actor names and times.</li>
        <li>Your text size, contrast and officer name preferences, in your own browser only. The demo PIN stays in this browser tab.</li>
      </ul>
      <p>The demo database is reset regularly, and everything in it is deleted.</p>
      <h2>Automated reading</h2>
      <p>
        Uploaded images may be sent to a third-party model (Google Gemini, free tier) to read their fields. Eligibility is never
        decided by the model: published rules decide, and officers decide uncertain cases.
      </p>
      <h2>Responsible use</h2>
      <ul>
        {LIMITATIONS.map(([title, body]) => (
          <li key={title}>
            <strong>{title}</strong> {body}
          </li>
        ))}
      </ul>
    </InfoPage>
  );
}

export function Terms() {
  return (
    <InfoPage title="Terms of use" lead="The conditions for using this demonstration portal.">
      <h2>A demonstration, not a service</h2>
      <p>
        The {PORTAL} is a hackathon demonstration by a fictional {DEPARTMENT}. It does not provide real benefits, decisions or advice,
        and its results have no legal effect.
      </p>
      <h2>Acceptable use</h2>
      <ul>
        <li>Use synthetic data only. Do not upload real documents or personal data.</li>
        <li>Do not try to overload the service. Uploads and applications are rate-limited per network address.</li>
        <li>Do not try to guess the demo PIN. Wrong attempts are limited.</li>
      </ul>
      <h2>No warranty</h2>
      <p>The portal is provided as it is, may change or be reset at any time, and may be unavailable without notice.</p>
    </InfoPage>
  );
}

export function Contact() {
  return (
    <InfoPage title="Contact" lead="Contact details for this fictional department.">
      <p>
        <strong>{DEPARTMENT}</strong> is fictional, and no office, phone line or mailbox exists. Messages are not monitored.
      </p>
      <h2>Helpdesk (illustration only)</h2>
      <ul>
        <li>Email: helpdesk@example.org (a reserved example address; nothing is delivered)</li>
        <li>Hours: not applicable, this is a demonstration</li>
      </ul>
      <h2>Before you write</h2>
      <p>
        Most questions are answered in <Link to="/help">Help and FAQs</Link>. For how decisions are made, see{" "}
        <Link to="/how-it-works">How it works</Link>.
      </p>
    </InfoPage>
  );
}

const SITEMAP: { title: string; links: { to: string; label: string }[] }[] = [
  { title: "Main pages", links: [{ to: "/", label: "Home" }, { to: "/how-it-works", label: "How it works" }, { to: "/help", label: "Help and FAQs" }] },
  {
    title: "Citizen services",
    links: [
      { to: "/citizen", label: "Citizen services overview" },
      { to: "/citizen/upload", label: "Upload documents" },
      { to: "/citizen/apply", label: "Apply for schemes" },
      { to: "/citizen/track", label: "Track your applications" },
    ],
  },
  { title: "Officers", links: [{ to: "/console", label: "Officer console" }] },
  {
    title: "Policies and contact",
    links: [
      { to: "/accessibility", label: "Accessibility statement" },
      { to: "/privacy", label: "Privacy and responsible use" },
      { to: "/terms", label: "Terms of use" },
      { to: "/contact", label: "Contact" },
    ],
  },
];

export function Sitemap() {
  return (
    <InfoPage title="Sitemap" lead="Every page on this portal.">
      {SITEMAP.map((group) => (
        <section key={group.title} aria-label={group.title}>
          <h2>{group.title}</h2>
          <ul>
            {group.links.map((l) => (
              <li key={l.to}>
                <Link to={l.to}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </InfoPage>
  );
}
