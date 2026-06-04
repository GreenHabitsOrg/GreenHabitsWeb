import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function PrivacyPolicyPage() {
  return (
    <div className="page-shell">
      <section className="page-hero">
        <div className="section-wrap">
          <div className="mx-auto max-w-4xl text-center">
            <p className="page-hero-kicker">LEGAL</p>
            <h1 className="page-hero-title">Privacy Policy</h1>
            <p className="page-hero-lead">Last updated: June 4, 2026</p>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="py-16">
        <div className="section-wrap max-w-4xl">
          <div className="fun-surface p-6 sm:p-10">
            <p className="mb-8 text-muted-foreground">
              GreenHabits (&ldquo;we,&rdquo; &ldquo;us,&rdquo; or &ldquo;our&rdquo;) is committed to protecting
              your personal data. This Privacy Policy explains what information
              we collect, why we collect it, how we use it, and the rights you
              have over it. It applies to our mobile application, our web
              platform at greenhabits.app, and any related services
              (collectively, the &ldquo;Services&rdquo;). We process personal data in
              accordance with Regulation (EU) 2016/679 (GDPR), applicable
              Romanian law, and other relevant data protection legislation.
            </p>
            <p className="mb-8 text-muted-foreground">
              <span className="font-medium text-foreground">
                The short version:
              </span>{" "}
              We collect only what we need to run the Services. We do not sell
              your data. We do not share your personal data with third parties
              for advertising, marketing, or commercial purposes. For business
              customers, employee eco-habit data is used exclusively to generate
              anonymised ESG reports within the platform — it goes nowhere else.
            </p>

            {/* Section 1 */}
            <div className="mb-10">
              <h2 className="mb-4 text-2xl font-semibold">
                1. Data Controller
              </h2>
              <p className="mb-4 text-muted-foreground">
                GreenHabits is the Data Controller for personal data processed
                in connection with consumer accounts, the web platform, and
                transactional communications. For personal data processed
                through the Workplace ESG Dashboard, GreenHabits acts as a Data
                Processor on behalf of the employer organisation (the Data
                Controller) in accordance with the Data Processing Agreement
                referenced in our Terms of Service.
              </p>
              <p className="text-muted-foreground">
                To contact us about data protection matters, use our{" "}
                <Link href="/contact" className="text-primary underline">
                  contact page
                </Link>
                . We will respond to all data subject requests within 30 days as
                required by GDPR Article 12.
              </p>
            </div>

            {/* Section 2 */}
            <div className="mb-10">
              <h2 className="mb-4 text-2xl font-semibold">
                2. Data We Collect
              </h2>

              <h3 className="mb-2 text-lg font-medium">
                2.1 Account &amp; Identity Data
              </h3>
              <p className="mb-4 text-muted-foreground">
                When you create an account we collect: your email address,
                display name, username (optional), profile photograph
                (optional), phone number (optional), and a short bio
                (optional). This data is necessary to create and maintain your
                account and to identify you within the app.
              </p>

              <h3 className="mb-2 text-lg font-medium">
                2.2 Eco-Habit &amp; Activity Data
              </h3>
              <p className="mb-4 text-muted-foreground">
                As you use the app we record the eco tasks you complete,
                including the task category (transport, energy, water, waste),
                date and time of completion, Eco Points and experience points
                earned, and streaks maintained. We derive estimated environmental
                impact figures — CO₂ saved, water saved, plastic avoided — from
                published reference data. These are estimates, not scientific
                measurements.
              </p>

              <h3 className="mb-2 text-lg font-medium">
                2.3 Task Validation Media
              </h3>
              <p className="mb-4 text-muted-foreground">
                Certain tasks require you to submit photographic or
                motion-sensor evidence for automated verification. This media
                is processed solely to validate task completion. Photographs
                and sensor data are retained for up to 30 days after a
                validation decision is reached, then deleted. They are never
                used for any other purpose, including training commercial AI
                models, advertising, or profiling.
              </p>

              <h3 className="mb-2 text-lg font-medium">
                2.4 Reward &amp; Points History
              </h3>
              <p className="mb-4 text-muted-foreground">
                We record your Eco Points balance, transactions (earned and
                spent), and any rewards redeemed through the platform. This is
                necessary to operate the rewards system and to handle any
                disputes about your balance.
              </p>

              <h3 className="mb-2 text-lg font-medium">
                2.5 Social &amp; Profile Data
              </h3>
              <p className="mb-4 text-muted-foreground">
                If you enable social features, we store your friend and
                follower relationships and whether your profile is set to
                public or private. You control these settings at any time from
                within the app.
              </p>

              <h3 className="mb-2 text-lg font-medium">
                2.6 App Settings &amp; Preferences
              </h3>
              <p className="mb-4 text-muted-foreground">
                We store your in-app preferences including notification
                settings, reminder times, language, theme, and whether you have
                opted in to sharing your data for impact analytics and workplace
                anonymity (for employees linked to a business).
              </p>

              <h3 className="mb-2 text-lg font-medium">
                2.7 Business Profile Data (Business Admins)
              </h3>
              <p className="mb-4 text-muted-foreground">
                When you register a Business Account we collect: your
                organisation&apos;s name, company email address, industry sector,
                and approximate employee count. We use this to set up your
                Workplace ESG Dashboard and to send subscription-related
                communications.
              </p>

              <h3 className="mb-2 text-lg font-medium">
                2.8 Technical &amp; Usage Data
              </h3>
              <p className="mb-4 text-muted-foreground">
                We collect limited technical data necessary to operate and
                secure the Services: your IP address (used to detect abuse and
                satisfy security logging obligations), browser or device type,
                operating system, and session authentication tokens. We do not
                use third-party analytics trackers, advertising SDKs, or
                behavioural profiling tools.
              </p>

              <h3 className="mb-2 text-lg font-medium">
                2.9 Location Data
              </h3>
              <p className="text-muted-foreground">
                With your explicit permission, we may use your approximate
                location to verify certain location-based eco tasks or to
                surface relevant local challenges. Location access is optional
                and can be revoked at any time through your device settings.
                We do not track or store your precise location history.
              </p>
            </div>

            {/* Section 3 */}
            <div className="mb-10">
              <h2 className="mb-4 text-2xl font-semibold">
                3. How We Use Your Data &amp; Legal Bases
              </h2>
              <p className="mb-4 text-muted-foreground">
                We only process your personal data when we have a lawful basis
                to do so under GDPR Article 6. The table below sets out each
                purpose and the legal basis we rely on.
              </p>
              <div className="overflow-x-auto">
                <table className="mb-4 w-full text-sm text-muted-foreground">
                  <thead>
                    <tr className="border-b border-border text-left">
                      <th className="pb-2 pr-4 font-medium text-foreground">
                        Purpose
                      </th>
                      <th className="pb-2 font-medium text-foreground">
                        Legal Basis
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50">
                    <tr>
                      <td className="py-2 pr-4">
                        Creating and managing your account
                      </td>
                      <td className="py-2">
                        Contract performance (Art. 6(1)(b))
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 pr-4">
                        Recording and validating eco task completions
                      </td>
                      <td className="py-2">
                        Contract performance (Art. 6(1)(b))
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 pr-4">
                        Managing Eco Points and rewards
                      </td>
                      <td className="py-2">
                        Contract performance (Art. 6(1)(b))
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 pr-4">
                        Sending transactional emails (invites, security alerts)
                      </td>
                      <td className="py-2">
                        Contract performance (Art. 6(1)(b))
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 pr-4">
                        Generating anonymised ESG reports for business accounts
                      </td>
                      <td className="py-2">
                        Contract performance / Legitimate interests (Art.
                        6(1)(b)(f))
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 pr-4">
                        Security monitoring and fraud prevention
                      </td>
                      <td className="py-2">
                        Legitimate interests (Art. 6(1)(f))
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 pr-4">
                        Complying with legal obligations (e.g., responding to
                        lawful requests)
                      </td>
                      <td className="py-2">
                        Legal obligation (Art. 6(1)(c))
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 pr-4">
                        Optional location-based features
                      </td>
                      <td className="py-2">Consent (Art. 6(1)(a))</td>
                    </tr>
                    <tr>
                      <td className="py-2 pr-4">
                        Optional marketing communications (if you opt in)
                      </td>
                      <td className="py-2">Consent (Art. 6(1)(a))</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="text-muted-foreground">
                Where we rely on consent, you may withdraw it at any time
                without affecting the lawfulness of processing before
                withdrawal. Withdrawing consent will not prevent you from
                using the core Services.
              </p>
            </div>

            {/* Section 4 */}
            <div className="mb-10">
              <h2 className="mb-4 text-2xl font-semibold">
                4. B2B Workplace ESG Processing
              </h2>
              <p className="mb-4 text-muted-foreground">
                When an employee is linked to a Business Account, their
                eco-habit activity data (task completions, CO₂ estimates, and
                points) may be included in that organisation&apos;s ESG reporting
                within the Workplace Dashboard.
              </p>
              <ul className="mb-4 list-inside list-disc space-y-2 text-muted-foreground">
                <li>
                  <span className="font-medium text-foreground">
                    Purpose is strictly limited:
                  </span>{" "}
                  Your activity data is used exclusively to calculate the
                  organisation&apos;s aggregate ESG metrics (Scope 1–3 emissions,
                  water savings, waste reduction) and to generate internal ESG
                  reports and audit exports. It is not used for any other
                  purpose by us or the employer.
                </li>
                <li>
                  <span className="font-medium text-foreground">
                    Anonymisation option:
                  </span>{" "}
                  Business Admins can enable an anonymity setting. When active,
                  your name is replaced with a neutral identifier (e.g.,
                  &ldquo;Employee 001&rdquo;) in all dashboard views and report exports.
                  GreenHabits retains the underlying link between your account
                  and the pseudonymous label solely for security, dispute
                  resolution, and legal compliance purposes, and does not expose
                  it to the employer.
                </li>
                <li>
                  <span className="font-medium text-foreground">
                    No external sharing:
                  </span>{" "}
                  ESG data generated from your activity never leaves the
                  GreenHabits platform to any third party. Reports downloaded
                  by the Business Admin are their responsibility under their own
                  obligations as Data Controller.
                </li>
                <li>
                  <span className="font-medium text-foreground">
                    Employer obligations:
                  </span>{" "}
                  The employer is required by our Terms of Service to inform you
                  of workplace data collection and to obtain any consent required
                  under Romanian Labour Law (Law no. 53/2003) before enrolling
                  you in the dashboard.
                </li>
              </ul>
              <p className="text-muted-foreground">
                If you have concerns about how your employer is using your
                GreenHabits data within their organisation, you should raise
                them directly with your employer as the Data Controller. You
                may also contact us, and we will assist to the extent of our
                role as Data Processor.
              </p>
            </div>

            {/* Section 5 */}
            <div className="mb-10">
              <h2 className="mb-4 text-2xl font-semibold">
                5. Data We Do Not Share
              </h2>
              <p className="mb-4 text-muted-foreground">
                We want to be unambiguous about this:
              </p>
              <ul className="list-inside list-disc space-y-2 text-muted-foreground">
                <li>
                  We do{" "}
                  <span className="font-medium text-foreground">not sell</span>{" "}
                  your personal data.
                </li>
                <li>
                  We do{" "}
                  <span className="font-medium text-foreground">not share</span>{" "}
                  your personal data with advertisers, data brokers, or any
                  third party for commercial or marketing purposes.
                </li>
                <li>
                  We do{" "}
                  <span className="font-medium text-foreground">
                    not use your data
                  </span>{" "}
                  to build advertising profiles or to target you with
                  third-party advertisements.
                </li>
                <li>
                  We do{" "}
                  <span className="font-medium text-foreground">
                    not integrate
                  </span>{" "}
                  third-party analytics SDKs, tracking pixels, or behavioural
                  monitoring tools into our Services.
                </li>
              </ul>
            </div>

            {/* Section 6 */}
            <div className="mb-10">
              <h2 className="mb-4 text-2xl font-semibold">
                6. Data Processors We Use
              </h2>
              <p className="mb-4 text-muted-foreground">
                To operate the Services, we engage the following data
                processors. Each is bound by a data processing agreement that
                restricts them to processing your data only on our documented
                instructions.
              </p>
              <div className="space-y-4">
                <div>
                  <h3 className="mb-1 text-base font-medium">
                    Google Firebase (Google LLC)
                  </h3>
                  <p className="text-muted-foreground">
                    Firebase provides our authentication infrastructure and
                    Firestore database. All user account data, activity records,
                    and business data are stored in Firestore. Google processes
                    this data as a sub-processor under Google&apos;s standard data
                    processing terms. Data may be stored in Google Cloud
                    infrastructure within or outside the EEA; international
                    transfers are covered by Standard Contractual Clauses (SCCs)
                    approved by the European Commission.
                  </p>
                </div>
                <div>
                  <h3 className="mb-1 text-base font-medium">
                    Resend (Resend Inc.)
                  </h3>
                  <p className="text-muted-foreground">
                    Resend is used exclusively to deliver transactional emails
                    — for example, business invitation emails sent to employee
                    email addresses. Resend receives only the recipient&apos;s email
                    address and the content of the transactional message. It
                    does not receive any other personal data and is not used for
                    marketing. International transfers are covered by SCCs.
                  </p>
                </div>
              </div>
              <p className="mt-4 text-muted-foreground">
                We will update this section if we engage additional processors.
                We will not engage a new processor in a way that materially
                affects your privacy without updating this Policy and, where
                required, seeking your consent.
              </p>
            </div>

            {/* Section 7 */}
            <div className="mb-10">
              <h2 className="mb-4 text-2xl font-semibold">
                7. International Data Transfers
              </h2>
              <p className="mb-4 text-muted-foreground">
                GreenHabits is based in Romania (EU). Our data processors
                Google Firebase and Resend are headquartered in the United
                States. Transfers of personal data to the US are conducted
                under the Standard Contractual Clauses (SCCs) adopted by the
                European Commission under GDPR Article 46(2)(c), which provide
                appropriate safeguards for your data.
              </p>
              <p className="text-muted-foreground">
                You may request a copy of the relevant transfer mechanisms by
                contacting us via our{" "}
                <Link href="/contact" className="text-primary underline">
                  contact page
                </Link>
                .
              </p>
            </div>

            {/* Section 8 */}
            <div className="mb-10">
              <h2 className="mb-4 text-2xl font-semibold">
                8. Data Retention
              </h2>
              <p className="mb-4 text-muted-foreground">
                We retain personal data only for as long as necessary for the
                purposes set out in this Policy or as required by law.
              </p>
              <ul className="list-inside list-disc space-y-2 text-muted-foreground">
                <li>
                  <span className="font-medium text-foreground">
                    Active account data:
                  </span>{" "}
                  Retained for the life of your account.
                </li>
                <li>
                  <span className="font-medium text-foreground">
                    Task validation media (photos, motion data):
                  </span>{" "}
                  Deleted within 30 days of the validation decision.
                </li>
                <li>
                  <span className="font-medium text-foreground">
                    After account deletion:
                  </span>{" "}
                  Most personal data is deleted within 30 days of your
                  deletion request. Aggregated, non-identifiable statistical
                  data (e.g., total community CO₂ saved) may be retained
                  indefinitely as it no longer constitutes personal data.
                </li>
                <li>
                  <span className="font-medium text-foreground">
                    Business subscription records:
                  </span>{" "}
                  Retained for up to 5 years after subscription end to comply
                  with Romanian fiscal and accounting obligations (Law no.
                  82/1991 on accounting).
                </li>
                <li>
                  <span className="font-medium text-foreground">
                    Security and abuse logs:
                  </span>{" "}
                  Retained for up to 12 months.
                </li>
                <li>
                  <span className="font-medium text-foreground">
                    Legal hold:
                  </span>{" "}
                  Data subject to an active legal dispute or regulatory
                  investigation may be retained beyond normal periods until the
                  matter is resolved.
                </li>
              </ul>
            </div>

            {/* Section 9 */}
            <div className="mb-10">
              <h2 className="mb-4 text-2xl font-semibold">
                9. Data Security
              </h2>
              <p className="mb-4 text-muted-foreground">
                We implement appropriate technical and organisational measures
                to protect your personal data against unauthorised access,
                accidental loss, destruction, or disclosure. These measures
                include:
              </p>
              <ul className="list-inside list-disc space-y-2 text-muted-foreground">
                <li>
                  All data in transit is encrypted using TLS 1.2 or higher.
                </li>
                <li>
                  Data at rest is encrypted by Firebase / Google Cloud Storage
                  using AES-256.
                </li>
                <li>
                  Access to production data is restricted to authorised
                  personnel only, governed by Firebase Security Rules and
                  server-side authorisation checks.
                </li>
                <li>
                  Authentication tokens are short-lived and rotated
                  automatically.
                </li>
              </ul>
              <p className="mt-4 text-muted-foreground">
                No security system is impenetrable. In the event of a personal
                data breach that is likely to result in a risk to your rights
                and freedoms, we will notify the ANSPDCP within 72 hours as
                required by GDPR Article 33 and, where required, notify
                affected individuals without undue delay.
              </p>
            </div>

            {/* Section 10 */}
            <div className="mb-10">
              <h2 className="mb-4 text-2xl font-semibold">
                10. Automated Decision-Making
              </h2>
              <p className="mb-4 text-muted-foreground">
                We use automated processing to validate eco task submissions
                (AI validation jobs). The effect of an automated rejection is
                that Eco Points are not credited for the submission. This does
                not produce legal or similarly significant effects as defined
                under GDPR Article 22.
              </p>
              <p className="text-muted-foreground">
                You may contest any automated validation decision by contacting
                us. We will review the submission manually and respond within
                30 days.
              </p>
            </div>

            {/* Section 11 */}
            <div className="mb-10">
              <h2 className="mb-4 text-2xl font-semibold">
                11. Cookies &amp; Local Storage
              </h2>
              <p className="mb-4 text-muted-foreground">
                We use a minimal set of technically necessary storage
                mechanisms:
              </p>
              <ul className="list-inside list-disc space-y-2 text-muted-foreground">
                <li>
                  <span className="font-medium text-foreground">
                    Authentication tokens:
                  </span>{" "}
                  Firebase Auth stores your session credentials in browser
                  IndexedDB or localStorage to keep you logged in. These are
                  strictly necessary for the Services to function.
                </li>
                <li>
                  <span className="font-medium text-foreground">
                    Theme preference:
                  </span>{" "}
                  Your dark/light mode choice is stored in localStorage so it
                  persists between sessions.
                </li>
              </ul>
              <p className="mt-4 text-muted-foreground">
                We do not set advertising cookies, tracking pixels, or any
                third-party cookies. We do not use Google Analytics, Meta
                Pixel, or any equivalent service.
              </p>
            </div>

            {/* Section 12 */}
            <div className="mb-10">
              <h2 className="mb-4 text-2xl font-semibold">
                12. Children&apos;s Privacy
              </h2>
              <p className="mb-4 text-muted-foreground">
                The Services are not directed to children under 13. We do not
                knowingly collect personal data from children under 13 without
                verifiable parental consent, as required by GDPR Article 8 and
                Romanian Law no. 506/2004. Users aged 13–17 require parental or
                guardian consent before registering.
              </p>
              <p className="text-muted-foreground">
                If we become aware that we have collected personal data from a
                child under 13 without appropriate consent, we will delete
                that data promptly. Parents or guardians who believe their
                child has created an account without consent may contact us for
                immediate deletion.
              </p>
            </div>

            {/* Section 13 */}
            <div className="mb-10">
              <h2 className="mb-4 text-2xl font-semibold">
                13. Your Rights Under GDPR
              </h2>
              <p className="mb-4 text-muted-foreground">
                As a data subject under GDPR, you have the following rights.
                You can exercise any of them by contacting us via our{" "}
                <Link href="/contact" className="text-primary underline">
                  contact page
                </Link>
                . We will respond within 30 days (extendable by a further 60
                days for complex requests, with notice to you).
              </p>
              <ul className="list-inside list-disc space-y-3 text-muted-foreground">
                <li>
                  <span className="font-medium text-foreground">
                    Right of Access (Art. 15):
                  </span>{" "}
                  You may request a copy of all personal data we hold about
                  you and information about how it is processed.
                </li>
                <li>
                  <span className="font-medium text-foreground">
                    Right to Rectification (Art. 16):
                  </span>{" "}
                  You may request correction of inaccurate or incomplete data.
                  Many fields can be updated directly in your account settings.
                </li>
                <li>
                  <span className="font-medium text-foreground">
                    Right to Erasure — &ldquo;Right to be Forgotten&rdquo; (Art. 17):
                  </span>{" "}
                  You may request deletion of your personal data. You can also
                  delete your account directly from the app settings, which
                  triggers deletion of your profile and activity data within 30
                  days, subject to legal retention requirements.
                </li>
                <li>
                  <span className="font-medium text-foreground">
                    Right to Restriction of Processing (Art. 18):
                  </span>{" "}
                  You may ask us to restrict processing of your data in certain
                  circumstances, such as while we verify a rectification
                  request.
                </li>
                <li>
                  <span className="font-medium text-foreground">
                    Right to Data Portability (Art. 20):
                  </span>{" "}
                  You may request your personal data in a structured,
                  machine-readable format (JSON or CSV) where processing is
                  based on contract or consent.
                </li>
                <li>
                  <span className="font-medium text-foreground">
                    Right to Object (Art. 21):
                  </span>{" "}
                  You may object to processing based on legitimate interests.
                  We will cease processing unless we demonstrate compelling
                  legitimate grounds that override your interests.
                </li>
                <li>
                  <span className="font-medium text-foreground">
                    Rights Related to Automated Decision-Making (Art. 22):
                  </span>{" "}
                  You may contest automated validation decisions, as described
                  in Section 10.
                </li>
                <li>
                  <span className="font-medium text-foreground">
                    Right to Withdraw Consent:
                  </span>{" "}
                  Where we process data based on consent (e.g., location
                  access, optional marketing), you may withdraw consent at any
                  time through your device or account settings. Withdrawal does
                  not affect the lawfulness of prior processing.
                </li>
              </ul>
            </div>

            {/* Section 14 */}
            <div className="mb-10">
              <h2 className="mb-4 text-2xl font-semibold">
                14. Complaints &amp; Supervisory Authority
              </h2>
              <p className="mb-4 text-muted-foreground">
                If you believe we have not handled your personal data in
                compliance with applicable law, we encourage you to contact us
                first so we can address your concern.
              </p>
              <p className="mb-4 text-muted-foreground">
                You also have the right to lodge a complaint with the Romanian
                data protection supervisory authority:
              </p>
              <div className="mb-4 rounded-2xl bg-secondary/60 p-4 text-sm text-muted-foreground">
                <p className="font-medium text-foreground">
                  Autoritatea Națională de Supraveghere a Prelucrării Datelor
                  cu Caracter Personal (ANSPDCP)
                </p>
                <p>B-dul G-ral. Gheorghe Magheru 28–30</p>
                <p>Sector 1, 010336 București, România</p>
                <p>
                  Website:{" "}
                  <span className="text-foreground">www.dataprotection.ro</span>
                </p>
              </div>
              <p className="text-muted-foreground">
                If you are resident in another EU Member State, you may also
                lodge a complaint with the supervisory authority in your country
                of habitual residence.
              </p>
            </div>

            {/* Section 15 */}
            <div className="mb-10">
              <h2 className="mb-4 text-2xl font-semibold">
                15. Changes to This Policy
              </h2>
              <p className="mb-4 text-muted-foreground">
                We may update this Privacy Policy from time to time. For
                material changes — such as new categories of data collected,
                new purposes, or new processors — we will notify you at least
                30 days in advance by posting a notice in the app or by email
                to your registered address. Non-material clarifications take
                effect upon posting, with the &ldquo;Last updated&rdquo; date revised
                accordingly.
              </p>
              <p className="text-muted-foreground">
                Continued use of the Services after a material change takes
                effect constitutes acceptance of the updated Policy. If you do
                not accept the changes, you may delete your account before the
                effective date.
              </p>
            </div>

            {/* Section 16 */}
            <div className="mb-10">
              <h2 className="mb-4 text-2xl font-semibold">16. Contact Us</h2>
              <p className="mb-4 text-muted-foreground">
                For any questions about this Privacy Policy, to exercise your
                data rights, or to report a data protection concern, please
                contact us:
              </p>
              <Button asChild variant="link" className="h-auto p-0 text-primary">
                <Link href="/contact">Contact the GreenHabits Team</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Back to Home */}
      <section className="pb-16 text-center">
        <div className="section-wrap">
          <Button asChild variant="outline" className="rounded-3xl">
            <Link href="/">Back to Home</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
