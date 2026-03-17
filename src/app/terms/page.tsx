import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function TermsOfServicePage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <section className="relative overflow-hidden px-6 pb-20 pt-20 sm:pt-24">
        <div className="absolute right-6 top-6 z-0 h-36 w-36 rounded-full bg-secondary/70" />
        <div className="absolute left-6 top-14 z-0 h-44 w-44 rounded-full bg-muted/70" />
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Terms of Service
          </h1>
          <p className="mt-4 text-muted-foreground">
            Last updated: January 1, 2024
          </p>
        </div>
      </section>

      {/* Content */}
      <section className="px-6 py-16">
        <div className="mx-auto max-w-4xl">
          <p className="mb-8 text-muted-foreground">
            Welcome to GreenHabits. These Terms of Service govern your use of
            the GreenHabits mobile application and related services. By
            accessing or using the app, you agree to be bound by these terms.
            Please read them carefully before using our services.
          </p>

          {/* Section 1 */}
          <div className="mb-10">
            <h2 className="mb-4 text-2xl font-semibold">
              1. Acceptance of Terms
            </h2>
            <p className="mb-4 text-muted-foreground">
              By downloading, installing, or using the GreenHabits application,
              you acknowledge that you have read, understood, and agree to be
              bound by these Terms of Service. If you do not agree to these
              terms, you must not use the application.
            </p>
            <p className="text-muted-foreground">
              We reserve the right to update or modify these terms at any time.
              Your continued use of the app after any changes constitutes
              acceptance of the revised terms. We encourage you to review these
              terms periodically.
            </p>
          </div>

          {/* Section 2 */}
          <div className="mb-10">
            <h2 className="mb-4 text-2xl font-semibold">2. Use of Service</h2>
            <h3 className="mb-2 text-lg font-medium">Eligible Users</h3>
            <p className="mb-4 text-muted-foreground">
              You must be at least 13 years of age to use GreenHabits. If you
              are under 18, you must have the consent of a parent or legal
              guardian. By using the app, you represent and warrant that you meet
              these eligibility requirements.
            </p>
            <h3 className="mb-2 text-lg font-medium">
              Account Responsibility
            </h3>
            <p className="text-muted-foreground">
              You are responsible for maintaining the confidentiality of your
              account credentials and for all activities that occur under your
              account. You agree to notify us immediately of any unauthorized
              use of your account. GreenHabits is not liable for any losses
              arising from unauthorized access to your account.
            </p>
          </div>

          {/* Section 3 */}
          <div className="mb-10">
            <h2 className="mb-4 text-2xl font-semibold">
              3. Eco Points & Rewards
            </h2>
            <p className="mb-4 text-muted-foreground">
              Eco Points are virtual credits earned through the use of the
              GreenHabits application. The following terms apply to Eco Points
              and rewards:
            </p>
            <ul className="list-inside list-disc space-y-2 text-muted-foreground">
              <li>
                <span className="font-medium text-foreground">
                  No Monetary Value:
                </span>{" "}
                Eco Points have no cash value and cannot be exchanged for
                currency. They are non-transferable between users and cannot be
                sold, bartered, or traded.
              </li>
              <li>
                <span className="font-medium text-foreground">
                  Subject to Terms:
                </span>{" "}
                All rewards and redemption options are subject to availability
                and may be modified, suspended, or discontinued at any time
                without prior notice. GreenHabits reserves the right to adjust
                point values and reward offerings.
              </li>
              <li>
                <span className="font-medium text-foreground">
                  Fraud Prevention:
                </span>{" "}
                Any attempt to earn Eco Points through fraudulent or misleading
                actions will result in the forfeiture of points and may lead to
                account suspension or termination.
              </li>
            </ul>
          </div>

          {/* Section 4 */}
          <div className="mb-10">
            <h2 className="mb-4 text-2xl font-semibold">4. User Content</h2>
            <p className="mb-4 text-muted-foreground">
              You are solely responsible for any content you submit, post, or
              display through the GreenHabits app, including but not limited to
              profile information, eco action logs, community posts, and
              challenge submissions.
            </p>
            <p className="text-muted-foreground">
              By submitting content to GreenHabits, you grant us a
              non-exclusive, worldwide, royalty-free license to use, display, and
              distribute your content within the app and for promotional
              purposes. You represent that you have the right to grant this
              license and that your content does not violate the rights of any
              third party.
            </p>
          </div>

          {/* Section 5 */}
          <div className="mb-10">
            <h2 className="mb-4 text-2xl font-semibold">
              5. Intellectual Property
            </h2>
            <p className="mb-4 text-muted-foreground">
              All content, features, and functionality of the GreenHabits
              application, including but not limited to text, graphics, logos,
              icons, images, audio clips, digital downloads, and software, are
              the exclusive property of GreenHabits and are protected by
              international copyright, trademark, patent, trade secret, and
              other intellectual property laws.
            </p>
            <p className="text-muted-foreground">
              You may not reproduce, distribute, modify, create derivative works
              of, publicly display, publicly perform, republish, download, store,
              or transmit any materials from the app without the prior written
              consent of GreenHabits, except as permitted by these terms for
              personal, non-commercial use.
            </p>
          </div>

          {/* Section 6 */}
          <div className="mb-10">
            <h2 className="mb-4 text-2xl font-semibold">
              6. Limitation of Liability
            </h2>
            <p className="mb-4 text-muted-foreground">
              To the fullest extent permitted by applicable law, GreenHabits and
              its officers, directors, employees, and agents shall not be liable
              for any indirect, incidental, special, consequential, or punitive
              damages, or any loss of profits or revenues, whether incurred
              directly or indirectly, or any loss of data, use, goodwill, or
              other intangible losses resulting from your access to or use of the
              app.
            </p>
            <p className="text-muted-foreground">
              GreenHabits does not guarantee the accuracy, completeness, or
              usefulness of any information on the app and will not be
              responsible for any errors or omissions in the content or for any
              actions taken based on the information provided.
            </p>
          </div>

          {/* Section 7 */}
          <div className="mb-10">
            <h2 className="mb-4 text-2xl font-semibold">
              7. Changes to Terms
            </h2>
            <p className="mb-4 text-muted-foreground">
              We reserve the right to modify or replace these Terms of Service at
              any time at our sole discretion. If a revision is material, we will
              provide at least 30 days notice prior to any new terms taking
              effect by posting a notice within the app or sending an email
              notification.
            </p>
            <p className="text-muted-foreground">
              What constitutes a material change will be determined at our sole
              discretion. By continuing to access or use our app after those
              revisions become effective, you agree to be bound by the revised
              terms.
            </p>
          </div>

          {/* Section 8 */}
          <div className="mb-10">
            <h2 className="mb-4 text-2xl font-semibold">8. Contact Us</h2>
            <p className="mb-4 text-muted-foreground">
              If you have any questions about these Terms of Service, please
              contact us:
            </p>
            <Button
              asChild
              variant="link"
              className="h-auto p-0 text-primary"
            >
              <Link href="/contact">Contact the GreenHabits Team</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Back to Home */}
      <section className="px-6 pb-16 text-center">
        <Button asChild variant="outline" className="rounded-3xl">
          <Link href="/">Back to Home</Link>
        </Button>
      </section>
    </div>
  );
}
