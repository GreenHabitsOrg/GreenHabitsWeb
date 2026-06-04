import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function TermsOfServicePage() {
  return (
    <div className="page-shell">
      <section className="page-hero">
        <div className="section-wrap">
          <div className="mx-auto max-w-4xl text-center">
            <p className="page-hero-kicker">LEGAL</p>
            <h1 className="page-hero-title">Terms of Service</h1>
            <p className="page-hero-lead">Last updated: June 4, 2026</p>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="py-16">
        <div className="section-wrap max-w-4xl">
          <div className="fun-surface p-6 sm:p-10">
            <p className="mb-8 text-muted-foreground">
              Welcome to GreenHabits. These Terms of Service (&ldquo;Terms&rdquo;) constitute
              a legally binding agreement between you and GreenHabits
              (&ldquo;GreenHabits,&rdquo; &ldquo;we,&rdquo; &ldquo;us,&rdquo; or &ldquo;our&rdquo;) governing your access to and use of
              the GreenHabits mobile application, web platform, and any related
              services (collectively, the &ldquo;Services&rdquo;). By creating an account or
              using the Services, you confirm that you have read, understood, and
              agree to be bound by these Terms. If you do not agree, do not use
              the Services.
            </p>

            {/* Section 1 */}
            <div className="mb-10">
              <h2 className="mb-4 text-2xl font-semibold">1. Definitions</h2>
              <ul className="list-inside list-disc space-y-2 text-muted-foreground">
                <li>
                  <span className="font-medium text-foreground">Services:</span>{" "}
                  The GreenHabits mobile application, web platform at
                  greenhabits.app, and all related features including the
                  consumer eco-habits tracker and the Workplace ESG Dashboard.
                </li>
                <li>
                  <span className="font-medium text-foreground">
                    Consumer User (&ldquo;User&rdquo;):
                  </span>{" "}
                  An individual who registers for a personal GreenHabits account
                  to track sustainable habits, earn Eco Points, and redeem
                  rewards.
                </li>
                <li>
                  <span className="font-medium text-foreground">
                    Business Account (&ldquo;Business&rdquo;):
                  </span>{" "}
                  An organisation that subscribes to the GreenHabits Workplace
                  ESG Dashboard to monitor employee eco-habit contributions and
                  Scope 1–3 emissions.
                </li>
                <li>
                  <span className="font-medium text-foreground">
                    Business Admin:
                  </span>{" "}
                  The individual who creates and manages a Business Account,
                  including inviting employees and accessing ESG reports.
                </li>
                <li>
                  <span className="font-medium text-foreground">Employee:</span>{" "}
                  An individual who joins GreenHabits through an invitation from
                  a Business Admin and whose eco-habit data may be aggregated
                  into that business&apos;s ESG reporting.
                </li>
                <li>
                  <span className="font-medium text-foreground">Eco Points:</span>{" "}
                  Virtual credits earned within the app by completing eco tasks;
                  they have no monetary value and are not currency.
                </li>
                <li>
                  <span className="font-medium text-foreground">Content:</span>{" "}
                  Any data, text, images, videos, or other material submitted by
                  users through the Services, including task completion evidence
                  submitted for AI validation.
                </li>
              </ul>
            </div>

            {/* Section 2 */}
            <div className="mb-10">
              <h2 className="mb-4 text-2xl font-semibold">
                2. Description of Services
              </h2>
              <h3 className="mb-2 text-lg font-medium">
                Consumer App (B2C)
              </h3>
              <p className="mb-4 text-muted-foreground">
                The GreenHabits consumer app allows individuals to track daily
                sustainable actions across categories including transport, energy,
                water, and waste; earn Eco Points and experience points (XP);
                unlock achievements; maintain streaks; view their estimated CO₂
                savings; and redeem Eco Points for rewards offered by GreenHabits
                or its partner brands.
              </p>
              <h3 className="mb-2 text-lg font-medium">
                Workplace ESG Dashboard (B2B)
              </h3>
              <p className="mb-4 text-muted-foreground">
                The Workplace ESG Dashboard is a subscription-based service for
                organisations. It aggregates anonymised or pseudonymised
                employee eco-habit data to provide businesses with Scope 1–3
                emissions tracking, ESG metrics, downloadable CSV and PDF
                reports, and goal-setting tools. The dashboard does not provide
                regulated financial, accounting, or legal advice. Businesses
                remain solely responsible for the accuracy of any information
                they submit to regulatory or reporting bodies.
              </p>
              <h3 className="mb-2 text-lg font-medium">
                AI-Assisted Task Validation
              </h3>
              <p className="text-muted-foreground">
                Certain eco tasks may require submission of photographic or
                motion-sensor evidence. This evidence is processed by automated
                systems (&ldquo;validation jobs&rdquo;) to verify task completion. Decisions
                may be made automatically; however, you may contest a rejected
                submission by contacting us. Validated or rejected status is
                final unless successfully contested.
              </p>
            </div>

            {/* Section 3 */}
            <div className="mb-10">
              <h2 className="mb-4 text-2xl font-semibold">
                3. Account Registration &amp; Eligibility
              </h2>
              <h3 className="mb-2 text-lg font-medium">Age Requirements</h3>
              <p className="mb-4 text-muted-foreground">
                You must be at least 13 years of age to create a personal
                account. Users aged 13–17 must have the consent of a parent or
                legal guardian before registering. By creating an account, you
                represent that you meet these age requirements. If we learn that
                a child under 13 has provided personal data without verifiable
                parental consent, we will delete that data promptly in
                accordance with applicable law, including the Romanian Law no.
                506/2004 and GDPR Article 8.
              </p>
              <h3 className="mb-2 text-lg font-medium">
                Account Accuracy
              </h3>
              <p className="mb-4 text-muted-foreground">
                You agree to provide accurate, current, and complete information
                during registration and to keep your account details up to date.
                You may not create an account on behalf of another person without
                their consent, impersonate any person or entity, or use a false
                identity.
              </p>
              <h3 className="mb-2 text-lg font-medium">
                Account Security
              </h3>
              <p className="text-muted-foreground">
                You are responsible for safeguarding your login credentials and
                for all activity that occurs under your account. Notify us
                immediately at{" "}
                <Link href="/contact" className="text-primary underline">
                  our contact page
                </Link>{" "}
                if you suspect unauthorised access. We are not liable for losses
                resulting from unauthorised use of your account that occurs
                through no fault of our own.
              </p>
            </div>

            {/* Section 4 */}
            <div className="mb-10">
              <h2 className="mb-4 text-2xl font-semibold">
                4. Eco Points &amp; Rewards
              </h2>
              <ul className="list-inside list-disc space-y-2 text-muted-foreground">
                <li>
                  <span className="font-medium text-foreground">
                    No Monetary Value:
                  </span>{" "}
                  Eco Points are virtual, in-app credits only. They have no cash
                  value, cannot be exchanged for currency, and are not a
                  financial instrument under Romanian Law no. 297/2004 or EU
                  financial regulations.
                </li>
                <li>
                  <span className="font-medium text-foreground">
                    Non-Transferable:
                  </span>{" "}
                  Eco Points are personal to your account and may not be
                  transferred, sold, gifted, or combined with another user&apos;s
                  points unless a feature explicitly permits this.
                </li>
                <li>
                  <span className="font-medium text-foreground">
                    Reward Availability:
                  </span>{" "}
                  Rewards in the reward store are subject to availability and
                  may be modified, withdrawn, or substituted at any time without
                  prior notice. Third-party rewards are fulfilled by partner
                  brands; GreenHabits is not responsible for the quality,
                  delivery, or terms of partner rewards.
                </li>
                <li>
                  <span className="font-medium text-foreground">
                    Expiry &amp; Forfeiture:
                  </span>{" "}
                  Eco Points may expire after a period of account inactivity as
                  specified in the app. Points will be forfeited upon account
                  termination and are not redeemable in cash upon closure.
                </li>
                <li>
                  <span className="font-medium text-foreground">
                    Fraud Prevention:
                  </span>{" "}
                  Any attempt to earn Eco Points through fraudulent, deceptive,
                  or automated means — including manipulation of device sensors,
                  submission of false evidence, or use of bots — will result in
                  immediate forfeiture of all accumulated points and may lead to
                  account suspension or permanent termination, as well as
                  potential legal action.
                </li>
              </ul>
            </div>

            {/* Section 5 */}
            <div className="mb-10">
              <h2 className="mb-4 text-2xl font-semibold">
                5. Business Accounts &amp; Workplace ESG Dashboard
              </h2>
              <h3 className="mb-2 text-lg font-medium">
                Business Subscription Plans
              </h3>
              <p className="mb-4 text-muted-foreground">
                Access to the Workplace ESG Dashboard requires a paid
                subscription (Starter, Professional, or Enterprise). Pricing,
                features, and billing terms are set out at the time of
                subscription. GreenHabits reserves the right to modify plan
                pricing with at least 30 days&apos; written notice to the Business
                Admin. Continued use after the notice period constitutes
                acceptance of the new pricing.
              </p>
              <h3 className="mb-2 text-lg font-medium">
                Business Admin Responsibilities
              </h3>
              <p className="mb-4 text-muted-foreground">
                The Business Admin is solely responsible for: (a) obtaining all
                necessary consents from employees before inviting them to join
                the workplace dashboard; (b) ensuring that the use of employee
                data complies with Romanian labour law, including Law no.
                53/2003 (Labour Code), GDPR, and any applicable collective
                bargaining agreements; (c) informing employees of the nature
                and scope of data collected through the Services; and (d)
                establishing appropriate internal policies regarding mandatory
                or voluntary participation.
              </p>
              <h3 className="mb-2 text-lg font-medium">
                Data Processing Agreement
              </h3>
              <p className="mb-4 text-muted-foreground">
                When a Business Account processes personal data of employees
                through the dashboard, GreenHabits acts as a Data Processor on
                behalf of the Business (the Data Controller) within the meaning
                of GDPR Article 28. By accepting these Terms, the Business
                enters into the Data Processing Agreement available at{" "}
                <Link href="/dpa" className="text-primary underline">
                  greenhabits.app/dpa
                </Link>
                , which is incorporated into these Terms by reference.
              </p>
              <h3 className="mb-2 text-lg font-medium">
                Employee Anonymity Setting
              </h3>
              <p className="text-muted-foreground">
                Businesses may enable a workplace anonymity setting for
                employees. When enabled, individual employee data is aggregated
                and presented without personal identifiers in the dashboard.
                However, GreenHabits retains identifiable records for security,
                legal, and fraud-prevention purposes in accordance with our
                Privacy Policy.
              </p>
            </div>

            {/* Section 6 */}
            <div className="mb-10">
              <h2 className="mb-4 text-2xl font-semibold">
                6. User Content &amp; AI Task Validation
              </h2>
              <p className="mb-4 text-muted-foreground">
                You retain ownership of Content you submit. By submitting
                Content, you grant GreenHabits a non-exclusive, worldwide,
                royalty-free, sublicensable licence to use, store, process,
                reproduce, and display such Content solely to: (a) provide the
                Services to you; (b) improve and train our AI validation models
                using anonymised or pseudonymised data; and (c) produce
                aggregated, non-identifiable statistics for marketing purposes.
                You represent that you own or have all necessary rights to the
                Content and that it does not infringe any third-party rights.
              </p>
              <p className="mb-4 text-muted-foreground">
                Photographs and motion-sensor data submitted for task validation
                are processed by automated systems. You have the right, under
                GDPR Article 22, not to be subject to a decision based solely on
                automated processing that produces legal or similarly significant
                effects on you. For task validation purposes, effects are limited
                to Eco Point credits; you may contest any validation outcome by
                contacting us.
              </p>
              <p className="text-muted-foreground">
                You must not submit Content that: is false, misleading, or
                fraudulent; infringes intellectual property rights; contains
                malware; depicts illegal activity; or violates the dignity of
                any person. GreenHabits may remove any Content at its
                discretion and without prior notice if it breaches these
                requirements.
              </p>
            </div>

            {/* Section 7 */}
            <div className="mb-10">
              <h2 className="mb-4 text-2xl font-semibold">
                7. Intellectual Property
              </h2>
              <p className="mb-4 text-muted-foreground">
                All elements of the GreenHabits Services — including software,
                source code, design, graphics, logos, icons, text, and
                compilation — are the exclusive property of GreenHabits and are
                protected by Romanian Law no. 8/1996 on copyright, EU Directive
                2009/24/EC on software, and applicable international intellectual
                property laws.
              </p>
              <p className="text-muted-foreground">
                We grant you a limited, non-exclusive, non-transferable,
                revocable licence to access and use the Services for their
                intended purposes. You may not reverse-engineer, decompile,
                disassemble, copy, reproduce, republish, modify, or create
                derivative works from any part of the Services without our prior
                written consent, except as expressly permitted by applicable law.
              </p>
            </div>

            {/* Section 8 */}
            <div className="mb-10">
              <h2 className="mb-4 text-2xl font-semibold">
                8. Prohibited Conduct
              </h2>
              <p className="mb-4 text-muted-foreground">
                You agree not to:
              </p>
              <ul className="list-inside list-disc space-y-2 text-muted-foreground">
                <li>Use the Services for any unlawful purpose or in violation of applicable laws;</li>
                <li>Attempt to gain unauthorised access to any part of the Services or infrastructure;</li>
                <li>Interfere with or disrupt the integrity or performance of the Services;</li>
                <li>Harvest or collect user data without authorisation;</li>
                <li>Use automated tools (bots, scrapers, or similar) to interact with the Services;</li>
                <li>Submit false or fabricated task evidence to earn Eco Points;</li>
                <li>Harass, abuse, or harm other users;</li>
                <li>Use the Services to transmit unsolicited commercial communications;</li>
                <li>Circumvent any technological protection measures.</li>
              </ul>
            </div>

            {/* Section 9 */}
            <div className="mb-10">
              <h2 className="mb-4 text-2xl font-semibold">
                9. Privacy &amp; Data Protection
              </h2>
              <p className="mb-4 text-muted-foreground">
                Our collection and use of personal data is governed by our{" "}
                <Link href="/privacy" className="text-primary underline">
                  Privacy Policy
                </Link>
                , which forms an integral part of these Terms. We process
                personal data in accordance with Regulation (EU) 2016/679
                (General Data Protection Regulation — GDPR) and applicable
                Romanian national implementing legislation.
              </p>
              <h3 className="mb-2 text-lg font-medium">
                Legal Bases for Processing
              </h3>
              <p className="mb-4 text-muted-foreground">
                We process personal data on the following legal bases: (a)
                performance of the contract between you and GreenHabits (GDPR
                Art. 6(1)(b)); (b) compliance with legal obligations (Art.
                6(1)(c)); (c) our legitimate interests in operating and
                improving the Services (Art. 6(1)(f)); and (d) your consent,
                where required — for example, for optional location data or
                marketing communications (Art. 6(1)(a)).
              </p>
              <h3 className="mb-2 text-lg font-medium">
                Your Data Subject Rights
              </h3>
              <p className="mb-4 text-muted-foreground">
                Under GDPR you have the right to: access your personal data;
                rectify inaccurate data; erase your data (&ldquo;right to be
                forgotten&rdquo;); restrict or object to processing; receive your data
                in a portable format; and not be subject to solely automated
                decision-making with significant effects. To exercise any of
                these rights, contact us via our{" "}
                <Link href="/contact" className="text-primary underline">
                  contact page
                </Link>
                . We will respond within the 30-day period prescribed by GDPR.
              </p>
              <h3 className="mb-2 text-lg font-medium">
                Supervisory Authority
              </h3>
              <p className="text-muted-foreground">
                If you believe we have not handled your personal data
                appropriately, you have the right to lodge a complaint with the
                Romanian supervisory authority:{" "}
                <span className="font-medium text-foreground">
                  Autoritatea Națională de Supraveghere a Prelucrării Datelor cu
                  Caracter Personal (ANSPDCP)
                </span>
                , B-dul G-ral. Gheorghe Magheru 28–30, Sector 1, București,
                Romania — www.dataprotection.ro. You may also lodge a complaint
                with the supervisory authority in your EU Member State of
                habitual residence.
              </p>
            </div>

            {/* Section 10 */}
            <div className="mb-10">
              <h2 className="mb-4 text-2xl font-semibold">
                10. Third-Party Services
              </h2>
              <p className="mb-4 text-muted-foreground">
                The Services are built on third-party infrastructure, including
                Google Firebase (authentication and database), which may process
                data outside the European Economic Area. Such transfers are
                subject to appropriate safeguards under GDPR Chapter V (Standard
                Contractual Clauses or adequacy decisions). Details are set out
                in our Privacy Policy.
              </p>
              <p className="text-muted-foreground">
                Partner brands whose rewards appear in the reward store operate
                under their own terms of service and privacy policies. GreenHabits
                is not a party to any agreement between you and a reward partner
                and is not liable for partner fulfilment, quality, or conduct.
              </p>
            </div>

            {/* Section 11 */}
            <div className="mb-10">
              <h2 className="mb-4 text-2xl font-semibold">
                11. Disclaimers
              </h2>
              <p className="mb-4 text-muted-foreground">
                The Services are provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis
                without warranties of any kind, either express or implied,
                including but not limited to implied warranties of
                merchantability, fitness for a particular purpose, and
                non-infringement, to the fullest extent permitted by applicable
                law.
              </p>
              <p className="mb-4 text-muted-foreground">
                CO₂ savings, water savings, and other environmental metrics
                displayed in the app are estimates based on published data
                sources and should not be relied upon as precise scientific
                measurements. GreenHabits makes no representations about the
                accuracy of ESG data for regulatory reporting purposes.
              </p>
              <p className="text-muted-foreground">
                Nothing in these Terms excludes or limits liability that cannot
                be excluded or limited under Romanian or EU law, including
                liability for death or personal injury caused by negligence,
                fraud or fraudulent misrepresentation, or any other liability
                that applicable law does not permit to be excluded.
              </p>
            </div>

            {/* Section 12 */}
            <div className="mb-10">
              <h2 className="mb-4 text-2xl font-semibold">
                12. Limitation of Liability
              </h2>
              <p className="mb-4 text-muted-foreground">
                To the fullest extent permitted by applicable law, GreenHabits&apos;
                total liability to you for all claims arising out of or relating
                to the Services in any 12-month period shall not exceed the
                greater of: (a) the amount you paid to GreenHabits in the same
                period; or (b) €50.
              </p>
              <p className="text-muted-foreground">
                GreenHabits shall not be liable for any indirect, incidental,
                special, consequential, or punitive damages, including loss of
                Eco Points (except where caused by our proven fault), loss of
                data, loss of profits, or business interruption, even if
                GreenHabits has been advised of the possibility of such damages.
                These limitations apply regardless of the legal theory on which
                the claim is based.
              </p>
            </div>

            {/* Section 13 */}
            <div className="mb-10">
              <h2 className="mb-4 text-2xl font-semibold">
                13. Indemnification
              </h2>
              <p className="text-muted-foreground">
                You agree to indemnify and hold harmless GreenHabits, its
                officers, employees, and agents from and against any claims,
                liabilities, damages, losses, and expenses (including reasonable
                legal fees) arising out of or in connection with: (a) your use
                of the Services in violation of these Terms; (b) Content you
                submit; (c) your violation of any third-party rights; or (d)
                your violation of applicable law.
              </p>
            </div>

            {/* Section 14 */}
            <div className="mb-10">
              <h2 className="mb-4 text-2xl font-semibold">
                14. Termination
              </h2>
              <p className="mb-4 text-muted-foreground">
                You may close your account at any time through the app settings
                or by contacting us. We will process deletion requests in
                accordance with our obligations under GDPR within 30 days, unless
                we are required to retain data by applicable law.
              </p>
              <p className="text-muted-foreground">
                We may suspend or terminate your account immediately if: (a) you
                materially breach these Terms; (b) we are required to do so by
                law; or (c) continued access poses a security risk. We will
                provide reasonable notice except where prohibited by law or
                where immediate action is necessary. Upon termination, all
                licences granted to you under these Terms cease immediately, and
                any accrued Eco Points are forfeited.
              </p>
            </div>

            {/* Section 15 */}
            <div className="mb-10">
              <h2 className="mb-4 text-2xl font-semibold">
                15. Governing Law &amp; Jurisdiction
              </h2>
              <p className="mb-4 text-muted-foreground">
                These Terms are governed by the laws of Romania, including but
                not limited to Law no. 365/2002 on electronic commerce, Law no.
                287/2009 (Romanian Civil Code), and applicable EU regulations
                including GDPR. Any dispute between you and GreenHabits
                relating to these Terms or the Services that cannot be resolved
                amicably shall be subject to the exclusive jurisdiction of the
                competent courts of Romania.
              </p>
              <p className="text-muted-foreground">
                If you are a consumer resident in another EU Member State, you
                may also benefit from any mandatory protective provisions of the
                law of your country of residence. EU consumers may also use the
                European Commission&apos;s Online Dispute Resolution (ODR) platform
                at{" "}
                <span className="font-medium text-foreground">
                  ec.europa.eu/consumers/odr
                </span>{" "}
                to attempt to resolve disputes out of court.
              </p>
            </div>

            {/* Section 16 */}
            <div className="mb-10">
              <h2 className="mb-4 text-2xl font-semibold">
                16. Modifications to These Terms
              </h2>
              <p className="mb-4 text-muted-foreground">
                We may update these Terms at any time. For material changes —
                including changes that affect your rights or increase your
                obligations — we will provide at least 30 days&apos; prior notice
                by publishing the updated Terms in the app or sending an email
                to your registered address. For non-material changes, the
                updated Terms become effective upon posting.
              </p>
              <p className="text-muted-foreground">
                If you do not agree with revised Terms, you must stop using the
                Services before the effective date and may close your account.
                Continued use of the Services after the effective date
                constitutes acceptance of the revised Terms.
              </p>
            </div>

            {/* Section 17 */}
            <div className="mb-10">
              <h2 className="mb-4 text-2xl font-semibold">
                17. Miscellaneous
              </h2>
              <p className="mb-4 text-muted-foreground">
                <span className="font-medium text-foreground">Severability:</span>{" "}
                If any provision of these Terms is found unlawful or
                unenforceable, that provision will be modified to the minimum
                extent necessary to make it enforceable, and the remaining
                provisions will continue in full force.
              </p>
              <p className="mb-4 text-muted-foreground">
                <span className="font-medium text-foreground">No Waiver:</span>{" "}
                Failure to enforce any provision of these Terms does not
                constitute a waiver of that right.
              </p>
              <p className="mb-4 text-muted-foreground">
                <span className="font-medium text-foreground">
                  Entire Agreement:
                </span>{" "}
                These Terms, together with our Privacy Policy and any Data
                Processing Agreement, constitute the entire agreement between
                you and GreenHabits regarding the Services and supersede all
                prior agreements on the same subject matter.
              </p>
              <p className="text-muted-foreground">
                <span className="font-medium text-foreground">Language:</span>{" "}
                These Terms are available in English and Romanian. In the event
                of any inconsistency, the English version shall prevail, except
                where Romanian law mandates otherwise.
              </p>
            </div>

            {/* Section 18 */}
            <div className="mb-10">
              <h2 className="mb-4 text-2xl font-semibold">
                18. Contact &amp; Data Controller
              </h2>
              <p className="mb-4 text-muted-foreground">
                GreenHabits is the Data Controller for personal data processed
                in connection with consumer accounts and the Data Processor for
                employee data processed through the Workplace ESG Dashboard. For
                any questions about these Terms, your account, or your data
                rights, please reach out:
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
