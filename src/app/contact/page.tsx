import { ContactForm } from "@/components/contact/contact-form";

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <section className="relative overflow-hidden px-4 pb-20 pt-20 sm:pt-24">
        <div className="absolute right-6 top-6 z-0 h-36 w-36 rounded-full bg-secondary/70" />
        <div className="absolute left-6 top-14 z-0 h-44 w-44 rounded-full bg-muted/70" />

        <div className="relative z-10 mx-auto max-w-2xl text-center">
          <h1 className="text-4xl font-bold tracking-tight text-primary">Contact Us</h1>
          <p className="mt-3 text-lg text-muted-foreground">
            Have a question, feedback, or partnership inquiry? We&apos;d love to hear from you.
          </p>
        </div>
      </section>

      <section className="px-4 pb-16">
        <div className="mx-auto max-w-2xl">

          <div className="rounded-4xl border-2 border-border/70 bg-card/90 p-6 shadow-sm sm:p-8">
            <ContactForm />
          </div>

          <div className="mt-12 grid gap-8 sm:grid-cols-2">
            <div className="rounded-4xl border-2 border-border/70 bg-card/90 p-6">
              <h2 className="text-lg font-semibold text-primary">
                Email Us
              </h2>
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

            <div className="rounded-4xl border-2 border-border/70 bg-card/90 p-6">
              <h2 className="text-lg font-semibold text-primary">
                Follow Us
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Stay connected and follow our journey on social media.
              </p>
              <div className="mt-3 flex gap-4">
                <a
                  href="https://twitter.com/greenhabitsapp"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-medium text-primary hover:text-primary/80"
                >
                  Twitter
                </a>
                <a
                  href="https://instagram.com/greenhabitsapp"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-medium text-primary hover:text-primary/80"
                >
                  Instagram
                </a>
                <a
                  href="https://linkedin.com/company/greenhabitsapp"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-medium text-primary hover:text-primary/80"
                >
                  LinkedIn
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
