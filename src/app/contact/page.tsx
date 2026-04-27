import { ContactForm } from "@/components/contact/contact-form";
import { GradientText } from "@/components/ui/gradient-text";
import { Mail } from "lucide-react";

export default function ContactPage() {
  return (
    <div className="page-shell">
      <section className="page-hero">
        <div className="section-wrap">
          <div className="mx-auto max-w-2xl text-center">
            <p className="page-hero-kicker">CONTACT</p>
            <h1 className="page-hero-title">
              Contact <GradientText>Us</GradientText>
            </h1>
            <p className="page-hero-lead">
              Have a question, feedback, or partnership inquiry? We&apos;d love to hear from you.
            </p>
          </div>
        </div>
      </section>

      <section className="pb-16">
        <div className="section-wrap max-w-5xl">
          <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="fun-surface p-6 sm:p-8">
              <ContactForm />
            </div>

            <div className="fun-surface p-6 sm:p-8">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex size-10 items-center justify-center rounded-2xl bg-secondary">
                  <Mail className="size-5 text-primary" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-primary">Email Us</h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    For direct support inquiries, reach out to us at:
                  </p>
                  <a
                    href="mailto:support@greenhabits.app"
                    className="mt-3 inline-block text-sm font-medium text-primary hover:text-primary/80"
                  >
                    support@greenhabits.app
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
