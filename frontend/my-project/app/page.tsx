import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import ContactForm from "./contact-form";

export const metadata: Metadata = {
  title: "SalonPulse | A clearer way to run your salon",
  description:
    "Keep salon visits, customer history, team activity, feedback, and branch performance together with SalonPulse by XRS.",
  openGraph: {
    title: "SalonPulse | A clearer way to run your salon",
    description: "A business management workspace for salon owners and barbers, by XRS.",
    type: "website",
  },
};

const shell = "mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10";
const sectionKicker = "text-[10px] font-bold tracking-[0.16em] text-[#6956d8]";
const sectionHeading =
  "mt-3 text-3xl font-semibold leading-[1.08] tracking-[-0.045em] text-[#292438] sm:text-4xl lg:text-[46px]";
const actionButton =
  "inline-flex min-h-12 items-center justify-center gap-3 rounded-xl bg-[#6956d8] px-5 py-3 text-sm font-semibold text-white shadow-[0_12px_26px_rgba(83,65,179,0.2)] transition hover:-translate-y-0.5 hover:bg-[#5844c5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6956d8]";

const capabilities = [
  { number: "01", title: "Visit records", badge: "Available", text: "Capture the services, team member, customer, and total for each completed visit, with a clear history of later corrections.", icon: "visit" },
  { number: "02", title: "Customer context", badge: "Available", text: "Keep customer contact details and visit history together so your team can recognize returning clients and follow up thoughtfully.", icon: "customer" },
  { number: "03", title: "Owner and barber workspaces", badge: "Available", text: "Give owners a business-wide view and barbers a focused workspace for their assigned visits, customers, and feedback.", icon: "team" },
  { number: "04", title: "Business insights", badge: "Available", text: "Review revenue and visit activity across branches and barbers using the records already in your workspace.", icon: "insights" },
  { number: "05", title: "Feedback and recovery", badge: "Available", text: "Connect private feedback to a visit, spot service concerns, and keep recovery tasks visible to the owner.", icon: "feedback" },
  { number: "06", title: "Bookings and messaging", badge: "In progress", text: "Scheduled appointment booking and real WhatsApp delivery are not live yet. The current workspace records visits and mock message activity.", icon: "message" },
];

const ownerBenefits = [
  "See revenue and visit activity by branch and barber",
  "Keep customer feedback and recovery work in view",
  "Maintain a history of important visit changes",
];
const barberBenefits = [
  "Open a workspace shaped around your role",
  "Review visits and customers assigned to you",
  "Keep visit-linked feedback and ratings in context",
];
const activityBars = [34, 48, 41, 62, 55, 73, 64, 85, 68, 96, 78, 88];

function Brand({ inverse = false }: { inverse?: boolean }) {
  return (
    <Link
      className={"inline-flex items-center gap-2.5 " + (inverse ? "text-white" : "text-[#292438]")}
      href="/"
      aria-label="SalonPulse by XRS home"
    >
      <span
        className={"grid h-10 w-10 shrink-0 place-items-center rounded-xl " + (inverse ? "bg-white/10 text-white" : "bg-[#eeeaff] text-[#6956d8]")}
        aria-hidden="true"
      >
        <svg viewBox="0 0 36 36" fill="none" className="h-7 w-7">
          <path d="M5 20h7l4-9 6 15 4-9h5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-[19px] font-extrabold tracking-[-0.04em]">SalonPulse</span>
        <span className={"mt-1 text-[9px] font-semibold tracking-[0.12em] " + (inverse ? "text-white/65" : "text-[#858092]")}>BY XRS</span>
      </span>
    </Link>
  );
}

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return (
    <svg aria-hidden="true" className="h-4 w-4 shrink-0" viewBox="0 0 20 20" fill="none">
      {diagonal ? (
        <path d="M5 15 15 5M6 5h9v9" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d="M3.5 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      )}
    </svg>
  );
}

function FeatureIcon({ name }: { name: string }) {
  const iconPaths: Record<string, ReactNode> = {
    visit: <><rect x="4" y="5" width="16" height="15" rx="3" /><path d="M8 3v4m8-4v4M4 10h16m-11 4h2m3 0h2m-7 3h2" /></>,
    customer: <><circle cx="10" cy="8" r="3.2" /><path d="M4 20v-1.2a6 6 0 0 1 12 0V20m2-9.5a3 3 0 0 0 0-5.8m1 8.1a5.2 5.2 0 0 1 2 4.1V20" /></>,
    team: <><circle cx="9" cy="8" r="3" /><circle cx="17" cy="9" r="2.3" /><path d="M3.5 20a5.5 5.5 0 0 1 11 0m2.2-4.6a4.6 4.6 0 0 1 4 4.6" /></>,
    insights: <><path d="M4 19V5m0 14h16" /><path d="m7 15 3.5-4 3 2 5-6" /><circle cx="18.5" cy="7" r="1" /></>,
    feedback: <><path d="M5 5.5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-5 3v-3H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z" /><path d="m12 8 1.1 2.2 2.4.3-1.8 1.7.4 2.4-2.1-1.2-2.1 1.2.4-2.4-1.8-1.7 2.4-.3L12 8Z" /></>,
    message: <><path d="M5 4.5h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-6l-5 3v-3H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Z" /><path d="M7 9h10M7 13h6" /></>,
  };
  return (
    <svg className="h-6 w-6 text-[#6956d8]" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">{iconPaths[name]}</g>
    </svg>
  );
}

function DashboardPreview() {
  return (
    <div className="relative mx-auto w-full max-w-[680px] lg:ml-6" aria-label="Illustrative SalonPulse owner dashboard preview">
      <div className="absolute -inset-5 -z-10 rounded-[36px] bg-[radial-gradient(ellipse_at_center,rgba(113,94,221,0.22),transparent_68%)] blur-2xl" aria-hidden="true" />
      <div className="overflow-hidden rounded-2xl border border-[#e8e5ef] bg-white shadow-[0_28px_90px_rgba(44,35,78,0.16)]">
        <div className="flex min-h-14 items-center gap-3 border-b border-[#efedf4] px-3 sm:px-5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#eeeaff] text-[#6956d8]" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5"><path d="M3 13h5l3-7 4 12 3-6h3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </span>
          <span className="text-xs font-bold tracking-[-0.02em] text-[#292438]">SalonPulse</span>
          <span className="ml-auto hidden text-[8px] font-bold tracking-[0.14em] text-[#858092] sm:block">OWNER WORKSPACE</span>
          <span className="grid h-8 w-8 place-items-center rounded-full bg-[#f1eff8] text-[9px] font-bold text-[#6956d8]" aria-hidden="true">SP</span>
        </div>
        <div className="grid sm:grid-cols-[42px_minmax(0,1fr)]">
          <div className="hidden flex-col items-center gap-3 border-r border-[#efedf4] bg-[#fbfaff] py-5 sm:flex" aria-hidden="true">
            <span className="h-7 w-7 rounded-lg bg-[#eeeaff] ring-1 ring-[#ddd7ff]"><i className="mx-auto mt-2 block h-3 w-3 rounded bg-[#8879e8]" /></span>
            <span className="h-2 w-4 rounded bg-[#e2dfeb]" /><span className="h-2 w-4 rounded bg-[#e2dfeb]" /><span className="h-2 w-4 rounded bg-[#e2dfeb]" /><span className="h-2 w-4 rounded bg-[#e2dfeb]" />
          </div>
          <div className="min-w-0 p-3 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div><span className="text-[8px] font-bold tracking-[0.14em] text-[#858092]">BUSINESS OVERVIEW</span><h2 className="mt-1 text-sm font-bold tracking-[-0.03em] text-[#292438] sm:text-base">Your shop at a glance</h2></div>
              <span className="rounded-lg border border-[#ece9f2] px-2.5 py-1.5 text-[8px] font-semibold text-[#625d70]">This month <b className="ml-1">⌄</b></span>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
              <div className="rounded-xl border border-[#efedf4] bg-white p-3"><span className="text-[8px] text-[#858092]">Recorded revenue</span><strong className="mt-1 block text-base font-bold tracking-[-0.04em] text-[#292438] sm:text-lg">₹2,84,500</strong><small className="mt-1 block text-[8px] text-[#198360]">↗ Across your branches</small></div>
              <div className="rounded-xl border border-[#efedf4] bg-white p-3"><span className="text-[8px] text-[#858092]">Completed visits</span><strong className="mt-1 block text-base font-bold tracking-[-0.04em] text-[#292438] sm:text-lg">438</strong><small className="mt-1 block text-[8px] text-[#858092]">Visits recorded this month</small></div>
              <div className="rounded-xl border border-[#efedf4] bg-white p-3"><span className="text-[8px] text-[#858092]">Customer rating</span><strong className="mt-1 block text-base font-bold tracking-[-0.04em] text-[#292438] sm:text-lg">4.8 <em className="text-[10px] not-italic text-[#858092]">/ 5</em></strong><small className="mt-1 block text-[8px] text-[#858092]">From visit-linked feedback</small></div>
            </div>
            <div className="mt-3 grid gap-3 lg:grid-cols-[1.25fr_1fr]">
              <div className="rounded-xl border border-[#efedf4] p-3">
                <div className="flex items-start justify-between gap-2"><div><strong className="block text-[9px] font-bold text-[#292438]">Revenue activity</strong><span className="text-[8px] text-[#858092]">Illustrative sample figures</span></div><span className="flex items-center gap-1 text-[8px] text-[#625d70]"><i className="h-1.5 w-1.5 rounded-full bg-[#8272e7]" />Recorded</span></div>
                <div className="relative mt-3 flex h-28 items-end gap-1 border-b border-[#efedf4] px-1">
                  <div className="absolute inset-x-0 top-0 flex h-full flex-col justify-between" aria-hidden="true"><i className="border-t border-dashed border-[#efedf4]" /><i className="border-t border-dashed border-[#efedf4]" /><i className="border-t border-dashed border-[#efedf4]" /></div>
                  {activityBars.map((height, index) => <span key={index} style={{ height: String(height) + "%" }} className={"relative z-10 flex-1 rounded-t-[3px] " + (index === 9 ? "bg-[#6956d8]" : "bg-[#dcd7fa]")} />)}
                </div>
                <div className="mt-1 flex justify-between px-1 text-[7px] text-[#858092]" aria-hidden="true"><span>Wk 1</span><span>Wk 2</span><span>Wk 3</span><span>Wk 4</span></div>
              </div>
              <div className="rounded-xl border border-[#efedf4] p-3">
                <div><strong className="block text-[9px] font-bold text-[#292438]">Workspace activity</strong><span className="text-[8px] text-[#858092]">Across your team</span></div>
                <div className="mt-3 space-y-2.5">
                  <div className="flex items-center gap-2"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[#eeeaff] text-[11px] text-[#6956d8]">↗</span><span className="min-w-0 flex-1"><b className="block text-[8px] text-[#292438]">Visit recorded</b><small className="block text-[7px] text-[#858092]">Customer visit added</small></span><time className="text-[7px] text-[#858092]">Now</time></div>
                  <div className="flex items-center gap-2"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[#fff4e6] text-[11px] text-[#bd7a19]">☆</span><span className="min-w-0 flex-1"><b className="block text-[8px] text-[#292438]">Feedback received</b><small className="block text-[7px] text-[#858092]">Private visit feedback</small></span><time className="text-[7px] text-[#858092]">2h</time></div>
                  <div className="flex items-center gap-2"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[#e8f6ee] text-[11px] text-[#198360]">✓</span><span className="min-w-0 flex-1"><b className="block text-[8px] text-[#292438]">Recovery updated</b><small className="block text-[7px] text-[#858092]">Owner task changed</small></span><time className="text-[7px] text-[#858092]">4h</time></div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 border-t border-[#efedf4] bg-[#fbfaff] px-4 py-2 text-[8px] text-[#858092]"><span className="h-1.5 w-1.5 rounded-full bg-[#8f80e8]" />Illustrative dashboard preview · sample figures</div>
      </div>
      <div className="absolute -bottom-5 -left-2 hidden items-center gap-2 rounded-xl border border-[#ece9f2] bg-white px-3 py-2.5 shadow-[0_12px_40px_rgba(44,35,78,0.13)] sm:flex lg:-left-8"><span className="text-base text-[#6956d8]">✦</span><span><strong className="block text-[9px] text-[#292438]">One clearer view</strong><small className="block text-[8px] text-[#858092]">For the whole team</small></span></div>
    </div>
  );
}

function CheckList({ items }: { items: string[] }) {
  return (
    <ul className="mt-5 space-y-3 text-[12px] leading-relaxed text-[#554f64]">
      {items.map((item) => <li key={item} className="flex items-start gap-2.5"><span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-[#e9e5ff] text-[9px] font-bold text-[#6956d8]" aria-hidden="true">✓</span>{item}</li>)}
    </ul>
  );
}

export default function HomePage() {
  return (
    <div className="min-h-screen overflow-hidden bg-[#fbfaff] text-[#292438]" id="top">
      <header className="sticky top-0 z-40 border-b border-[#e9e6f0]/80 bg-white/90 backdrop-blur-lg">
        <div className={shell + " flex min-h-[72px] items-center justify-between gap-5"}>
          <Brand />
          <nav className="hidden items-center gap-7 text-[12px] font-medium text-[#625d70] md:flex" aria-label="Main navigation">
            <Link className="transition hover:text-[#6956d8]" href="#features">Features</Link><Link className="transition hover:text-[#6956d8]" href="#solutions">Solutions</Link><Link className="transition hover:text-[#6956d8]" href="#about">About</Link><Link className="transition hover:text-[#6956d8]" href="#contact">Contact</Link>
          </nav>
          <div className="ml-auto hidden items-center gap-5 md:flex"><Link className="text-[12px] font-semibold text-[#494456] transition hover:text-[#6956d8]" href="/login">Sign in</Link><Link className="inline-flex items-center gap-2 rounded-lg bg-[#6956d8] px-4 py-2.5 text-[11px] font-semibold text-white transition hover:bg-[#5844c5]" href="#contact">Connect with us <Arrow diagonal /></Link></div>
          <details className="group relative md:hidden">
            <summary className="flex cursor-pointer list-none items-center gap-2 rounded-lg border border-[#e9e6f0] px-3 py-2 text-xs font-semibold text-[#494456] [&::-webkit-details-marker]:hidden">Menu <span className="text-sm leading-none transition group-open:rotate-45">+</span></summary>
            <nav className="absolute right-0 top-full mt-2 hidden w-60 gap-1 rounded-xl border border-[#ece9f2] bg-white p-2 shadow-xl group-open:grid" aria-label="Mobile navigation">
              <Link className="rounded-lg px-3 py-2.5 text-sm hover:bg-[#f5f3ff]" href="#features">Features</Link><Link className="rounded-lg px-3 py-2.5 text-sm hover:bg-[#f5f3ff]" href="#solutions">Solutions</Link><Link className="rounded-lg px-3 py-2.5 text-sm hover:bg-[#f5f3ff]" href="#about">About</Link><Link className="rounded-lg px-3 py-2.5 text-sm hover:bg-[#f5f3ff]" href="#contact">Contact</Link><Link className="rounded-lg px-3 py-2.5 text-sm hover:bg-[#f5f3ff]" href="/login">Sign in</Link>
              <Link className="mt-1 flex items-center justify-between rounded-lg bg-[#6956d8] px-3 py-2.5 text-sm font-semibold text-white" href="#contact">Connect with us <Arrow diagonal /></Link>
            </nav>
          </details>
        </div>
      </header>

      <main>
        <section className="relative isolate overflow-hidden border-b border-[#eeebf3] bg-[radial-gradient(ellipse_at_80%_16%,rgba(223,217,255,0.7),transparent_38%),linear-gradient(180deg,#fff_0%,#fbfaff_100%)]" aria-labelledby="hero-title">
          <div className={shell + " grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-[0.92fr_1.08fr] lg:gap-8 lg:py-24"}>
            <div className="relative z-10">
              <p className={sectionKicker + " flex items-center gap-2"}><span className="h-2 w-2 rounded-full bg-[#6956d8] ring-4 ring-[#eeeaff]" />SALON MANAGEMENT, IN SYNC</p>
              <h1 id="hero-title" className="mt-5 text-[clamp(2.75rem,6vw,5.1rem)] font-semibold leading-[1.02] tracking-[-0.065em] text-[#292438]">Run your salon.<br /><span className="text-[#6956d8]">Not your spreadsheets.</span></h1>
              <p className="mt-6 max-w-xl text-[15px] leading-7 text-[#6c6679]">Bring visits, customers, staff, and branch performance into one calmer workspace—so you can spend more time looking after the people in your chair.</p>
              <div className="mt-8 flex flex-wrap items-center gap-3"><Link className={actionButton} href="#contact">Connect with us <Arrow diagonal /></Link><Link className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-[#e3dfec] bg-white/70 px-5 py-3 text-sm font-semibold text-[#494456] transition hover:border-[#c8c0ef] hover:bg-white" href="/login">Sign in to SalonPulse <Arrow /></Link></div>
              <div className="mt-7 flex items-center gap-3 text-[11px] font-medium text-[#625d70]"><span className="flex -space-x-1.5" aria-hidden="true"><i className="h-5 w-5 rounded-full border-2 border-white bg-[#b7aaf4]" /><i className="h-5 w-5 rounded-full border-2 border-white bg-[#eccb9f]" /></span>Separate workspaces for salon owners and barbers</div>
            </div>
            <DashboardPreview />
          </div>
          <div className="border-t border-[#ece9f2] bg-white/65"><div className={shell + " flex flex-wrap items-center justify-center gap-x-7 gap-y-3 py-4 text-[10px] font-semibold text-[#6c6679] sm:gap-x-12"}><span>Clear records</span><i className="hidden h-1 w-1 rounded-full bg-[#b5adca] sm:block" /><span>Role-based workspaces</span><i className="hidden h-1 w-1 rounded-full bg-[#b5adca] sm:block" /><span>Branch-level visibility</span></div></div>
        </section>

        <section className="border-b border-[#efedf4] bg-white py-16 sm:py-20" id="about" aria-labelledby="about-title">
          <div className={shell}><p className={sectionKicker}>A BETTER VIEW OF THE DAY-TO-DAY</p><div className="mt-5 grid gap-6 md:grid-cols-2 md:items-end"><h2 id="about-title" className={sectionHeading}>Great service deserves<br /><span className="text-[#6956d8]">a clear record.</span></h2><p className="max-w-xl text-[14px] leading-7 text-[#6c6679]">SalonPulse helps independent salons and barbershops keep the work behind every visit connected—from the first customer detail to the owner’s view of how each branch is doing.</p></div></div>
        </section>

        <section className="py-16 sm:py-20" id="features" aria-labelledby="features-title">
          <div className={shell}>
            <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between"><div><p className={sectionKicker}>THE WORKSPACE</p><h2 id="features-title" className={sectionHeading}>The moving parts,<br /><span className="text-[#6956d8]">working together.</span></h2></div><p className="max-w-lg text-[13px] leading-6 text-[#6c6679]">From the visit floor to the owner’s overview, keep the details that help your business run in one place.</p></div>
            <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {capabilities.map((capability) => (
                <article className="group rounded-2xl border border-[#ece9f2] bg-white p-5 shadow-[0_6px_24px_rgba(43,35,73,0.035)] transition hover:-translate-y-1 hover:border-[#d9d2f5] hover:shadow-[0_16px_40px_rgba(43,35,73,0.09)] sm:p-6" key={capability.number}>
                  <div className="flex items-center justify-between"><span className="grid h-11 w-11 place-items-center rounded-xl bg-[#f1efff] transition group-hover:bg-[#e9e5ff]"><FeatureIcon name={capability.icon} /></span><span className={"rounded-full px-2.5 py-1 text-[9px] font-semibold " + (capability.badge === "Available" ? "bg-[#eaf7f1] text-[#18734f]" : "bg-[#fff4e6] text-[#9c681b]")}>{capability.badge}</span></div>
                  <span className="mt-6 block text-[9px] font-bold tracking-[0.14em] text-[#a39caf]">{capability.number}</span><h3 className="mt-2 text-[16px] font-semibold tracking-[-0.025em] text-[#292438]">{capability.title}</h3><p className="mt-2.5 text-[12px] leading-6 text-[#6c6679]">{capability.text}</p>
                </article>
              ))}
            </div>
            <p className="mt-5 text-[10px] leading-5 text-[#858092]">Product previews use illustrative sample figures. Features marked “In progress” are not available in the current workspace.</p>
          </div>
        </section>

        <section className="border-y border-[#eeebf3] bg-white py-16 sm:py-20" id="solutions" aria-labelledby="solutions-title">
          <div className={shell}>
            <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between"><div><p className={sectionKicker}>MADE FOR THE WHOLE TEAM</p><h2 id="solutions-title" className={sectionHeading}>One business.<br /><span className="text-[#6956d8]">Two focused views.</span></h2></div><p className="max-w-lg text-[13px] leading-6 text-[#6c6679]">Owners need the wider picture. Barbers need the details tied to their work. SalonPulse keeps each view relevant.</p></div>
            <div className="mt-9 grid gap-5 md:grid-cols-2">
              <article className="relative isolate overflow-hidden rounded-2xl bg-[#f2efff] p-6 sm:p-8"><div className="absolute -right-7 -top-8 -z-10 h-40 w-40 rounded-full border-[22px] border-[#e7e1ff]" aria-hidden="true" /><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-white text-xs font-bold text-[#6956d8] shadow-sm">01</span><span className="text-[9px] font-bold tracking-[0.14em] text-[#6956d8]">FOR SALON OWNERS</span></div><h3 className="mt-6 text-2xl font-semibold leading-tight tracking-[-0.04em] text-[#292438] sm:text-3xl">Know how your<br />business is doing.</h3><p className="mt-3 max-w-md text-[12px] leading-6 text-[#625d70]">Bring branch activity, recorded revenue, customer feedback, and team performance into the same view.</p><CheckList items={ownerBenefits} /><Link className="mt-6 inline-flex items-center gap-2 text-[11px] font-semibold text-[#5844c5] hover:gap-3" href="/login">Explore the owner workspace <Arrow /></Link><div className="mt-7 flex h-12 items-end gap-2 opacity-70" aria-hidden="true"><i className="h-5 w-5 rounded-t bg-[#c9c0f5]" /><i className="h-8 w-5 rounded-t bg-[#b8acf0]" /><i className="h-6 w-5 rounded-t bg-[#d2cbf7]" /><i className="h-11 w-5 rounded-t bg-[#9383e6]" /></div></article>
              <article className="relative isolate overflow-hidden rounded-2xl bg-[#292438] p-6 text-white sm:p-8"><div className="absolute -right-8 -top-9 -z-10 h-44 w-44 rounded-full border-[24px] border-white/5" aria-hidden="true" /><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-white/10 text-xs font-bold text-white">02</span><span className="text-[9px] font-bold tracking-[0.14em] text-[#b9afff]">FOR BARBERS & STAFF</span></div><h3 className="mt-6 text-2xl font-semibold leading-tight tracking-[-0.04em] text-white sm:text-3xl">Stay close to<br />your customers.</h3><p className="mt-3 max-w-md text-[12px] leading-6 text-white/65">Keep your customer visits and feedback close at hand in a simpler, role-appropriate workspace.</p><ul className="mt-5 space-y-3 text-[12px] leading-relaxed text-white/80">{barberBenefits.map((item) => <li key={item} className="flex items-start gap-2.5"><span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-white/10 text-[9px] text-[#c9c0ff]" aria-hidden="true">✓</span>{item}</li>)}</ul><Link className="mt-6 inline-flex items-center gap-2 text-[11px] font-semibold text-white hover:gap-3" href="/login">Explore the barber workspace <Arrow /></Link><div className="mt-7 flex h-12 items-end gap-2 opacity-75" aria-hidden="true"><i className="h-6 w-5 rounded-t bg-[#9888ee]" /><i className="h-10 w-5 rounded-t bg-[#6956d8]" /><i className="h-7 w-5 rounded-t bg-[#b1a5f4]" /></div></article>
            </div>
          </div>
        </section>

        <section className="py-16 sm:py-20" aria-labelledby="steps-title">
          <div className={shell}>
            <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between"><div><p className={sectionKicker}>HOW IT WORKS</p><h2 id="steps-title" className={sectionHeading}>A simpler rhythm<br /><span className="text-[#6956d8]">for the shop.</span></h2></div><p className="max-w-lg text-[13px] leading-6 text-[#6c6679]">Start with the records your team already creates. SalonPulse helps make them easier to find and useful to act on.</p></div>
            <div className="mt-10 grid gap-4 md:grid-cols-3">
              <article className="rounded-2xl border border-[#ece9f2] bg-white p-5 sm:p-6"><span className="grid h-9 w-9 place-items-center rounded-full bg-[#eeeaff] text-[10px] font-bold text-[#6956d8]">01</span><div className="my-5 h-px w-full bg-[#efedf4]" /><h3 className="text-sm font-semibold text-[#292438]">Sign in by role</h3><p className="mt-2 text-[11px] leading-6 text-[#6c6679]">Owners and barbers enter their own focused workspace with account-based access.</p></article>
              <article className="rounded-2xl border border-[#ece9f2] bg-white p-5 sm:p-6"><span className="grid h-9 w-9 place-items-center rounded-full bg-[#eeeaff] text-[10px] font-bold text-[#6956d8]">02</span><div className="my-5 h-px w-full bg-[#efedf4]" /><h3 className="text-sm font-semibold text-[#292438]">Record the visit</h3><p className="mt-2 text-[11px] leading-6 text-[#6c6679]">Capture who came in, what service they received, and who looked after them.</p></article>
              <article className="rounded-2xl border border-[#ece9f2] bg-white p-5 sm:p-6"><span className="grid h-9 w-9 place-items-center rounded-full bg-[#eeeaff] text-[10px] font-bold text-[#6956d8]">03</span><div className="my-5 h-px w-full bg-[#efedf4]" /><h3 className="text-sm font-semibold text-[#292438]">See what needs care</h3><p className="mt-2 text-[11px] leading-6 text-[#6c6679]">Review activity, linked feedback, and service recovery follow-up in context.</p></article>
            </div>
          </div>
        </section>

        <section className="px-5 pb-16 sm:px-8 sm:pb-20 lg:px-10" aria-labelledby="pricing-title">
          <div className="relative mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 overflow-hidden rounded-3xl bg-[linear-gradient(120deg,#2d2741_0%,#514477_56%,#6956d8_100%)] px-6 py-10 text-white sm:px-10 sm:py-12 md:flex-row md:items-center">
            <div className="relative z-10"><p className="text-[10px] font-bold tracking-[0.16em] text-[#c7bfff]">PLANS & ACCESS</p><h2 id="pricing-title" className="mt-3 text-3xl font-semibold leading-tight tracking-[-0.045em] sm:text-4xl">The right setup<br /><span className="text-[#c7bfff]">starts with a conversation.</span></h2><p className="mt-4 max-w-xl text-[12px] leading-6 text-white/70">Public pricing is not published in this demo. Connect with XRS to discuss access and current plan details.</p></div>
            <Link className="relative z-10 inline-flex min-h-12 shrink-0 items-center gap-3 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#514477] transition hover:-translate-y-0.5 hover:bg-[#f3f0ff]" href="#contact">Ask about plans <Arrow diagonal /></Link>
            <span className="absolute -right-10 -top-20 h-64 w-64 rounded-full border-[30px] border-white/5" aria-hidden="true" />
          </div>
        </section>

        <section className="border-y border-[#ece9f2] bg-white py-16 sm:py-20" id="contact" aria-labelledby="contact-title">
          <div className={shell + " grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14"}>
            <div><p className={sectionKicker}>LET’S TALK SALON OPERATIONS</p><h2 id="contact-title" className={sectionHeading + " mt-4"}>Make room for<br /><span className="text-[#6956d8]">better work.</span></h2><p className="mt-4 max-w-md text-[13px] leading-7 text-[#6c6679]">Tell us what you are looking for. The XRS team can answer questions about SalonPulse, access, or a walkthrough.</p></div>
            <div className="grid content-start gap-4"><ContactForm /><Link className="inline-flex items-center gap-2 text-[11px] font-semibold text-[#5844c5]" href="/login">Already have an account? Sign in <Arrow diagonal /></Link></div>
          </div>
        </section>
      </main>

      <footer className="bg-[#292438] text-white">
        <div className={shell + " grid gap-8 py-10 md:grid-cols-[1fr_auto_auto] md:items-center"}>
          <div><Brand inverse /><p className="mt-3 text-[10px] text-white/60">A clearer way to run your salon, by XRS.</p></div>
          <nav className="flex flex-wrap gap-x-5 gap-y-3 text-[10px] text-white/70" aria-label="Footer navigation"><Link className="hover:text-white" href="#features">Features</Link><Link className="hover:text-white" href="#solutions">Solutions</Link><Link className="hover:text-white" href="#about">About</Link><Link className="hover:text-white" href="#contact">Contact</Link><Link className="hover:text-white" href="/login">Sign in</Link></nav>
          <Link className="grid h-9 w-9 place-items-center rounded-full border border-white/20 text-sm text-white transition hover:bg-white/10" href="#top" aria-label="Back to top">↑</Link>
        </div>
        <div className="border-t border-white/10"><div className={shell + " flex flex-col justify-between gap-2 py-4 text-[9px] leading-5 text-white/45 sm:flex-row"}><span>XRS — X-Industry Revolution Systems</span><span>SalonPulse is a business management workspace for salons and barbershops.</span></div></div>
      </footer>
    </div>
  );
}
