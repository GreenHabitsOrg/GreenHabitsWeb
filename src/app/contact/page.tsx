import { ContactForm } from "@/components/contact/contact-form";

export default function ContactPage() {
  return (
    <div className="page-shell">
      <section className="page-hero">
        <div className="section-wrap">
          <div className="mx-auto max-w-2xl text-center">
            <p className="page-hero-kicker">CONTACT</p>
            <h1 className="page-hero-title">Contact Us</h1>
            <p className="page-hero-lead">
              Have a question, feedback, or partnership inquiry? We&apos;d love to hear from you.
            </p>
          </div>
        </div>
      </section>

      <section className="pb-16">
        <div className="section-wrap max-w-2xl">
          <div className="fun-surface p-6 shadow-sm sm:p-8">
            <ContactForm />
          </div>

          <div className="mt-12 grid gap-8">
            <div className="fun-surface p-6">
              <h2 className="text-lg font-semibold text-primary">Email Us</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                For direct support inquiries, reach out to us at:
              </p>
              <a
                href="mailto:support@greenhabits.app"
                className="mt-2 inline-block text-sm font-medium text-primary hover:text-primary/80"
              >
                support@greenhabits.app
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
