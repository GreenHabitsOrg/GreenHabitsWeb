import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <section className="relative overflow-hidden px-6 pb-20 pt-20 sm:pt-24">
        <div className="absolute right-6 top-6 z-0 h-36 w-36 rounded-full bg-secondary/70" />
        <div className="absolute left-6 top-14 z-0 h-44 w-44 rounded-full bg-muted/70" />
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Privacy Policy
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
            At GreenHabits, we take your privacy seriously. This Privacy Policy
            explains how we collect, use, disclose, and safeguard your
            information when you use our mobile application. Please read this
            privacy policy carefully. If you do not agree with the terms of this
            privacy policy, please do not access the application.
          </p>

          {/* Section 1 */}
          <div className="mb-10">
            <h2 className="mb-4 text-2xl font-semibold">
              1. Information We Collect
            </h2>
            <p className="mb-4 text-muted-foreground">
              We may collect information about you in a variety of ways. The
              information we may collect via the application includes:
            </p>
            <h3 className="mb-2 text-lg font-medium">Personal Information</h3>
            <p className="mb-4 text-muted-foreground">
              When you create an account, we collect personally identifiable
              information such as your name, email address, and profile picture.
              This information is used to identify you within the app and
              personalize your experience.
            </p>
            <h3 className="mb-2 text-lg font-medium">Usage Data</h3>
            <p className="mb-4 text-muted-foreground">
              We automatically collect information about how you interact with
              the app, including the eco tasks you complete, your points history,
              reward redemptions, and feature usage patterns. This helps us
              improve the app and provide better recommendations.
            </p>
            <h3 className="mb-2 text-lg font-medium">Location Data</h3>
            <p className="text-muted-foreground">
              With your permission, we may collect your approximate location data
              to provide location-based eco challenges and to verify certain
              sustainability actions. You can disable location sharing at any
              time through your device settings.
            </p>
          </div>

          {/* Section 2 */}
          <div className="mb-10">
            <h2 className="mb-4 text-2xl font-semibold">
              2. How We Use Your Information
            </h2>
            <p className="mb-4 text-muted-foreground">
              We use the information we collect in the following ways:
            </p>
            <ul className="mb-4 list-inside list-disc space-y-2 text-muted-foreground">
              <li>
                <span className="font-medium text-foreground">
                  Provide Services:
                </span>{" "}
                To operate and maintain the GreenHabits app, process your eco
                actions, manage your Eco Points, and facilitate reward
                redemptions.
              </li>
              <li>
                <span className="font-medium text-foreground">
                  Improve the App:
                </span>{" "}
                To understand how users interact with our app so we can improve
                functionality, fix bugs, and develop new features that better
                serve our community.
              </li>
              <li>
                <span className="font-medium text-foreground">
                  Personalize Experience:
                </span>{" "}
                To tailor eco challenges, recommendations, and content to your
                interests, habits, and sustainability goals.
              </li>
            </ul>
          </div>

          {/* Section 3 */}
          <div className="mb-10">
            <h2 className="mb-4 text-2xl font-semibold">3. Data Sharing</h2>
            <p className="mb-4 text-muted-foreground">
              We do not sell, trade, or rent your personal information to third
              parties. We may share your information only in the following
              circumstances:
            </p>
            <ul className="mb-4 list-inside list-disc space-y-2 text-muted-foreground">
              <li>
                <span className="font-medium text-foreground">
                  Service Providers:
                </span>{" "}
                We may share information with third-party vendors who perform
                services on our behalf, such as payment processing, data
                analytics, email delivery, hosting services, and customer
                support.
              </li>
              <li>
                <span className="font-medium text-foreground">
                  Legal Requirements:
                </span>{" "}
                We may disclose your information if required to do so by law or
                in response to valid requests by public authorities.
              </li>
              <li>
                <span className="font-medium text-foreground">
                  Aggregated Data:
                </span>{" "}
                We may share anonymized, aggregated data about our user
                community (such as total CO2 saved) for marketing and
                partnership purposes.
              </li>
            </ul>
          </div>

          {/* Section 4 */}
          <div className="mb-10">
            <h2 className="mb-4 text-2xl font-semibold">4. Data Security</h2>
            <p className="mb-4 text-muted-foreground">
              We use administrative, technical, and physical security measures to
              help protect your personal information. While we have taken
              reasonable steps to secure the personal information you provide to
              us, please be aware that no security measures are perfect or
              impenetrable.
            </p>
            <ul className="list-inside list-disc space-y-2 text-muted-foreground">
              <li>
                <span className="font-medium text-foreground">
                  Encryption:
                </span>{" "}
                All data transmitted between your device and our servers is
                encrypted using industry-standard TLS/SSL protocols.
              </li>
              <li>
                <span className="font-medium text-foreground">
                  Secure Storage:
                </span>{" "}
                Your personal data is stored on secure servers with restricted
                access, regular security audits, and automated threat detection
                systems.
              </li>
            </ul>
          </div>

          {/* Section 5 */}
          <div className="mb-10">
            <h2 className="mb-4 text-2xl font-semibold">5. Your Rights</h2>
            <p className="mb-4 text-muted-foreground">
              You have certain rights regarding your personal information:
            </p>
            <ul className="list-inside list-disc space-y-2 text-muted-foreground">
              <li>
                <span className="font-medium text-foreground">Access:</span> You
                have the right to request a copy of the personal information we
                hold about you.
              </li>
              <li>
                <span className="font-medium text-foreground">
                  Correction:
                </span>{" "}
                You have the right to request that we correct any inaccurate or
                incomplete personal information.
              </li>
              <li>
                <span className="font-medium text-foreground">Deletion:</span>{" "}
                You have the right to request the deletion of your personal
                information. You can delete your account directly from the app
                settings, which will remove all associated data.
              </li>
            </ul>
          </div>

          {/* Section 6 */}
          <div className="mb-10">
            <h2 className="mb-4 text-2xl font-semibold">6. Contact Us</h2>
            <p className="mb-4 text-muted-foreground">
              If you have questions or concerns about this Privacy Policy or our
              data practices, please contact us:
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
