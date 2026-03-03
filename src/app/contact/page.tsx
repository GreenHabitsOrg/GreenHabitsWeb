import { ContactForm } from "@/components/contact/contact-form";

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-zinc-50 px-4 py-16 dark:bg-black">
      <div className="mx-auto max-w-2xl">
        <div className="mb-10 text-center">
          <h1 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Contact Us
          </h1>
          <p className="mt-3 text-lg text-zinc-600 dark:text-zinc-400">
            Have a question, feedback, or partnership inquiry? We&apos;d love to
            hear from you.
          </p>
        </div>

        <div className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950 sm:p-8">
          <ContactForm />
        </div>

        <div className="mt-12 grid gap-8 sm:grid-cols-2">
          <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              Email Us
            </h2>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              For direct support inquiries, reach out to us at:
            </p>
            <a
              href="mailto:support@greenhabits.app"
              className="mt-2 inline-block text-sm font-medium text-emerald-600 hover:text-emerald-500 dark:text-emerald-400 dark:hover:text-emerald-300"
            >
              support@greenhabits.app
            </a>
          </div>

          <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              Follow Us
            </h2>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              Stay connected and follow our journey on social media.
            </p>
            <div className="mt-3 flex gap-4">
              <a
                href="https://twitter.com/greenhabitsapp"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-medium text-emerald-600 hover:text-emerald-500 dark:text-emerald-400 dark:hover:text-emerald-300"
              >
                Twitter
              </a>
              <a
                href="https://instagram.com/greenhabitsapp"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-medium text-emerald-600 hover:text-emerald-500 dark:text-emerald-400 dark:hover:text-emerald-300"
              >
                Instagram
              </a>
              <a
                href="https://linkedin.com/company/greenhabitsapp"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-medium text-emerald-600 hover:text-emerald-500 dark:text-emerald-400 dark:hover:text-emerald-300"
              >
                LinkedIn
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
