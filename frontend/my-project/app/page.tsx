import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import ContactForm from "./contact-form";
import styles from "./landing.module.css";

export const metadata: Metadata = {
  title: "SalonPulse | A clearer way to run your salon",
  description:
    "Keep salon visits, customer history, team activity, feedback, and branch performance together with SalonPulse by XRS.",
  openGraph: {
    title: "SalonPulse | A clearer way to run your salon",
    description:
      "A business management workspace for salon owners and barbers, by XRS.",
    type: "website",
  },
};

const capabilities = [
  {
    number: "01",
    title: "Visit records",
    badge: "Available",
    text: "Capture the services, team member, customer, and total for each completed visit, with a clear history of later corrections.",
    icon: "visit",
  },
  {
    number: "02",
    title: "Customer context",
    badge: "Available",
    text: "Keep customer contact details and visit history together so your team can recognize returning clients and follow up thoughtfully.",
    icon: "customer",
  },
  {
    number: "03",
    title: "Owner and barber workspaces",
    badge: "Available",
    text: "Give owners a business-wide view and barbers a focused workspace for their assigned visits, customers, and feedback.",
    icon: "team",
  },
  {
    number: "04",
    title: "Business insights",
    badge: "Available",
    text: "Review revenue and visit activity across branches and barbers using the records already in your workspace.",
    icon: "insights",
  },
  {
    number: "05",
    title: "Feedback and recovery",
    badge: "Available",
    text: "Connect private feedback to a visit, spot service concerns, and keep recovery tasks visible to the owner.",
    icon: "feedback",
  },
  {
    number: "06",
    title: "Bookings and messaging",
    badge: "In progress",
    text: "Scheduled appointment booking and real WhatsApp delivery are not live yet. The current workspace records visits and mock message activity.",
    icon: "message",
  },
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
      className={`${styles.brand} ${inverse ? styles.brandInverse : ""}`}
      href="/"
      aria-label="SalonPulse by XRS home"
    >
      <span className={styles.brandMark} aria-hidden="true">
        <svg viewBox="0 0 36 36" fill="none">
          <path
            d="M5 20h7l4-9 6 15 4-9h5"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className={styles.brandWords}>
        <span className={styles.brandName}>SalonPulse</span>
        <span className={styles.brandBy}>by XRS</span>
      </span>
    </Link>
  );
}

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className={styles.arrowIcon}
      viewBox="0 0 20 20"
      fill="none"
    >
      {diagonal ? (
        <path
          d="M5 15 15 5M6 5h9v9"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : (
        <path
          d="M3.5 10h12m-5-5 5 5-5 5"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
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
    <svg className={styles.featureIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">
        {iconPaths[name]}
      </g>
    </svg>
  );
}

function DashboardPreview() {
  return (
    <div className={styles.previewWrap} aria-label="Illustrative SalonPulse owner dashboard preview">
      <div className={styles.previewGlow} aria-hidden="true" />
      <div className={styles.previewCard}>
        <div className={styles.previewTopbar}>
          <div className={styles.previewBrand}>
            <span className={styles.previewLogo} aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none"><path d="M3 13h5l3-7 4 12 3-6h3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </span>
            <span>SalonPulse</span>
          </div>
          <span className={styles.previewWorkspace}>OWNER WORKSPACE</span>
          <span className={styles.previewAvatar} aria-hidden="true">SP</span>
        </div>
        <div className={styles.previewBody}>
          <div className={styles.previewSide} aria-hidden="true">
            <span className={styles.previewSideActive}><i /></span>
            <span><i /></span>
            <span><i /></span>
            <span><i /></span>
            <span><i /></span>
          </div>
          <div className={styles.previewMain}>
            <div className={styles.previewHeading}>
              <div>
                <span className={styles.previewEyebrow}>BUSINESS OVERVIEW</span>
                <h2>Your shop at a glance</h2>
              </div>
              <span className={styles.previewPeriod}>This month <b>⌄</b></span>
            </div>
            <div className={styles.previewStats}>
              <div className={styles.previewStat}>
                <span>Recorded revenue</span><strong>₹2,84,500</strong><small><i>↗</i> Across your branches</small>
              </div>
              <div className={styles.previewStat}>
                <span>Completed visits</span><strong>438</strong><small>Visits recorded this month</small>
              </div>
              <div className={styles.previewStat}>
                <span>Customer rating</span><strong>4.8 <em>/ 5</em></strong><small>From visit-linked feedback</small>
              </div>
            </div>
            <div className={styles.previewLower}>
              <div className={styles.previewChart}>
                <div className={styles.previewPanelHead}>
                  <div><strong>Revenue activity</strong><span>Illustrative sample figures</span></div>
                  <span className={styles.previewChartKey}><i /> Recorded</span>
                </div>
                <div className={styles.chartArea}>
                  <div className={styles.chartGrid} aria-hidden="true"><i /><i /><i /></div>
                  <div className={styles.chartBars} aria-hidden="true">
                    {activityBars.map((height, index) => (
                      <span key={index} style={{ height: `${height}%` }} className={index === 9 ? styles.chartBarHighlight : ""} />
                    ))}
                  </div>
                </div>
                <div className={styles.chartMonths} aria-hidden="true"><span>Wk 1</span><span>Wk 2</span><span>Wk 3</span><span>Wk 4</span></div>
              </div>
              <div className={styles.previewActivity}>
                <div className={styles.previewPanelHead}>
                  <div><strong>Workspace activity</strong><span>Across your team</span></div>
                  <span className={styles.activityDots} aria-hidden="true">···</span>
                </div>
                <div className={styles.activityLine}><span className={styles.activityIconLavender}>↗</span><span><b>Visit recorded</b><small>Customer visit added</small></span><time>Now</time></div>
                <div className={styles.activityLine}><span className={styles.activityIconAmber}>☆</span><span><b>Feedback received</b><small>Private visit feedback</small></span><time>2h</time></div>
                <div className={styles.activityLine}><span className={styles.activityIconGreen}>✓</span><span><b>Recovery updated</b><small>Owner task changed</small></span><time>4h</time></div>
              </div>
            </div>
          </div>
        </div>
        <div className={styles.previewCaption}><span />Illustrative dashboard preview · sample figures</div>
      </div>
      <div className={styles.previewNote}><span>✦</span><div><strong>One clearer view</strong><small>For the whole team</small></div></div>
    </div>
  );
}

function CheckList({ items }: { items: string[] }) {
  return (
    <ul className={styles.checkList}>
      {items.map((item) => (
        <li key={item}><span aria-hidden="true">✓</span>{item}</li>
      ))}
    </ul>
  );
}

export default function HomePage() {
  return (
    <div className={styles.page} id="top">
      <header className={styles.header}>
        <div className={styles.navShell}>
          <Brand />
          <nav className={styles.desktopNav} aria-label="Main navigation">
            <Link href="#features">Features</Link>
            <Link href="#solutions">Solutions</Link>
            <Link href="#about">About</Link>
            <Link href="#contact">Contact</Link>
          </nav>
          <div className={styles.navActions}>
            <Link className={styles.signInLink} href="/login">Sign in</Link>
            <Link className={styles.navCta} href="#contact">Connect with us <Arrow diagonal /></Link>
          </div>
          <details className={styles.mobileMenu}>
            <summary aria-label="Open navigation menu"><span>Menu</span><i /><i /></summary>
            <nav aria-label="Mobile navigation">
              <Link href="#features">Features</Link>
              <Link href="#solutions">Solutions</Link>
              <Link href="#about">About</Link>
              <Link href="#contact">Contact</Link>
              <Link href="/login">Sign in</Link>
              <Link className={styles.mobileCta} href="#contact">Connect with us <Arrow diagonal /></Link>
            </nav>
          </details>
        </div>
      </header>

      <main>
        <section className={styles.hero} aria-labelledby="hero-title">
          <div className={styles.heroInner}>
            <div className={styles.heroCopy}>
              <p className={styles.kicker}><span />SALON MANAGEMENT, IN SYNC</p>
              <h1 id="hero-title">Run your salon.<br /><span>Not your spreadsheets.</span></h1>
              <p className={styles.heroText}>Bring visits, customers, staff, and branch performance into one calmer workspace—so you can spend more time looking after the people in your chair.</p>
              <div className={styles.heroActions}>
                <Link className={styles.primaryButton} href="#contact">Connect with us <Arrow diagonal /></Link>
                <Link className={styles.secondaryButton} href="/login">Sign in to SalonPulse <Arrow /></Link>
              </div>
              <div className={styles.heroFootnote}><span className={styles.roleDots}><i /><i /></span><span>Separate workspaces for salon owners and barbers</span></div>
            </div>
            <DashboardPreview />
          </div>
          <div className={styles.heroBottom}>
            <span>Clear records</span><i /><span>Role-based workspaces</span><i /><span>Branch-level visibility</span>
          </div>
        </section>

        <section className={styles.introBand} id="about" aria-labelledby="about-title">
          <div className={styles.sectionShell}>
            <p className={styles.sectionKicker}>A BETTER VIEW OF THE DAY-TO-DAY</p>
            <div className={styles.introGrid}>
              <h2 id="about-title">Great service deserves<br /><span>a clear record.</span></h2>
              <p>SalonPulse helps independent salons and barbershops keep the work behind every visit connected—from the first customer detail to the owner’s view of how each branch is doing.</p>
            </div>
          </div>
        </section>

        <section className={styles.featuresSection} id="features" aria-labelledby="features-title">
          <div className={styles.sectionShell}>
            <div className={styles.sectionHeader}>
              <div><p className={styles.sectionKicker}>THE WORKSPACE</p><h2 id="features-title">The moving parts,<br /><span>working together.</span></h2></div>
              <p>From the visit floor to the owner’s overview, keep the details that help your business run in one place.</p>
            </div>
            <div className={styles.featureGrid}>
              {capabilities.map((capability) => (
                <article className={styles.featureCard} key={capability.number}>
                  <div className={styles.featureCardTop}><span className={styles.featureIconWrap}><FeatureIcon name={capability.icon} /></span><span className={capability.badge === "Available" ? styles.availableBadge : styles.progressBadge}>{capability.badge}</span></div>
                  <span className={styles.featureNumber}>{capability.number}</span>
                  <h3>{capability.title}</h3>
                  <p>{capability.text}</p>
                </article>
              ))}
            </div>
            <p className={styles.capabilityNote}>Product previews use illustrative sample figures. Features marked “In progress” are not available in the current workspace.</p>
          </div>
        </section>

        <section className={styles.audienceSection} id="solutions" aria-labelledby="solutions-title">
          <div className={styles.sectionShell}>
            <div className={styles.sectionHeader}>
              <div><p className={styles.sectionKicker}>MADE FOR THE WHOLE TEAM</p><h2 id="solutions-title">One business.<br /><span>Two focused views.</span></h2></div>
              <p>Owners need the wider picture. Barbers need the details tied to their work. SalonPulse keeps each view relevant.</p>
            </div>
            <div className={styles.audienceGrid}>
              <article className={`${styles.audienceCard} ${styles.ownerCard}`}>
                <div className={styles.audienceTop}><span className={styles.audienceIcon}>01</span><span className={styles.audienceLabel}>FOR SALON OWNERS</span></div>
                <h3>Know how your<br />business is doing.</h3>
                <p>Bring branch activity, recorded revenue, customer feedback, and team performance into the same view.</p>
                <CheckList items={ownerBenefits} />
                <Link className={styles.audienceLink} href="/login">Explore the owner workspace <Arrow /></Link>
                <div className={styles.ownerDecoration} aria-hidden="true"><span /><span /><span /><span /></div>
              </article>
              <article className={`${styles.audienceCard} ${styles.barberCard}`}>
                <div className={styles.audienceTop}><span className={styles.audienceIcon}>02</span><span className={styles.audienceLabel}>FOR BARBERS & STAFF</span></div>
                <h3>Stay close to<br />your customers.</h3>
                <p>Keep your customer visits and feedback close at hand in a simpler, role-appropriate workspace.</p>
                <CheckList items={barberBenefits} />
                <Link className={styles.audienceLink} href="/login">Explore the barber workspace <Arrow /></Link>
                <div className={styles.barberDecoration} aria-hidden="true"><span /><span /><span /></div>
              </article>
            </div>
          </div>
        </section>

        <section className={styles.stepsSection} aria-labelledby="steps-title">
          <div className={styles.sectionShell}>
            <div className={styles.sectionHeader}>
              <div><p className={styles.sectionKicker}>HOW IT WORKS</p><h2 id="steps-title">A simpler rhythm<br /><span>for the shop.</span></h2></div>
              <p>Start with the records your team already creates. SalonPulse helps make them easier to find and useful to act on.</p>
            </div>
            <div className={styles.stepsGrid}>
              <article className={styles.stepCard}><span>01</span><div className={styles.stepLine} /><h3>Sign in by role</h3><p>Owners and barbers enter their own focused workspace with account-based access.</p></article>
              <article className={styles.stepCard}><span>02</span><div className={styles.stepLine} /><h3>Record the visit</h3><p>Capture who came in, what service they received, and who looked after them.</p></article>
              <article className={styles.stepCard}><span>03</span><div className={styles.stepLine} /><h3>See what needs care</h3><p>Review activity, linked feedback, and service recovery follow-up in context.</p></article>
            </div>
          </div>
        </section>

        <section className={styles.pricingSection} aria-labelledby="pricing-title">
          <div className={styles.pricingCard}>
            <div><p className={styles.sectionKicker}>PLANS & ACCESS</p><h2 id="pricing-title">The right setup<br /><span>starts with a conversation.</span></h2><p>Public pricing is not published in this demo. Connect with XRS to discuss access and current plan details.</p></div>
            <Link className={styles.lightButton} href="#contact">Ask about plans <Arrow diagonal /></Link>
            <span className={styles.pricingOrbit} aria-hidden="true" />
          </div>
        </section>

        <section className={styles.contactSection} id="contact" aria-labelledby="contact-title">
          <div className={styles.contactInner}>
            <div>
              <p className={styles.sectionKicker}>LET’S TALK SALON OPERATIONS</p>
              <h2 id="contact-title">Make room for<br /><span>better work.</span></h2>
              <p>Tell us what you are looking for. The XRS team can answer questions about SalonPulse, access, or a walkthrough.</p>
            </div>
            <div className={styles.contactActions}>
              <ContactForm />
              <Link className={styles.primaryButton} href="/login">Already have an account? Sign in <Arrow diagonal /></Link>
            </div>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerTop}>
          <div><Brand inverse /><p>A clearer way to run your salon, by XRS.</p></div>
          <nav aria-label="Footer navigation"><Link href="#features">Features</Link><Link href="#solutions">Solutions</Link><Link href="#about">About</Link><Link href="#contact">Contact</Link><Link href="/login">Sign in</Link></nav>
          <Link className={styles.footerTopLink} href="#top" aria-label="Back to top">↑</Link>
        </div>
        <div className={styles.footerBottom}><span>XRS — X-Industry Revolution Systems</span><span>SalonPulse is a business management workspace for salons and barbershops.</span></div>
      </footer>
    </div>
  );
}
