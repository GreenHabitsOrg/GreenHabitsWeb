import Link from "next/link";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { GradientText } from "@/components/ui/gradient-text";

const faqCategories = [
  {
    category: "Account & Setup",
    questions: [
      {
        question: "How do I create an account?",
        answer:
          "Download the app and sign up with your email. The setup takes less than a minute!",
      },
      {
        question: "Is GreenHabits free to use?",
        answer:
          "Yes! GreenHabits is completely free to download and use. Some premium features may be available in the future.",
      },
    ],
  },
  {
    category: "Earning Points",
    questions: [
      {
        question: "How do I earn Eco Points?",
        answer:
          "Complete daily eco tasks, log sustainable actions, participate in challenges, and maintain streaks to earn Eco Points.",
      },
      {
        question: "What are daily eco tasks?",
        answer:
          "Daily eco tasks are personalized sustainability challenges like using a reusable bag, taking public transport, or reducing water usage.",
      },
    ],
  },
  {
    category: "Redeeming Rewards",
    questions: [
      {
        question: "What rewards can I redeem?",
        answer:
          "You can redeem Eco Points for discounts from sustainable brands, plant trees, or donate to environmental causes.",
      },
      {
        question: "How long do points take to process?",
        answer:
          "Points are credited instantly after completing a verified action. Reward redemptions are processed within 24-48 hours.",
      },
    ],
  },
  {
    category: "Privacy & Data",
    questions: [
      {
        question: "How is my data used?",
        answer:
          "We only collect data necessary for app functionality. Your data is never sold to third parties. See our Privacy Policy for details.",
      },
      {
        question: "Can I delete my account?",
        answer:
          "Yes, you can delete your account and all associated data from the app settings at any time.",
      },
    ],
  },
];

export default function FAQPage() {
  return (
    <div className="page-shell">
      <section className="page-hero">
        <div className="section-wrap">
          <div className="mx-auto max-w-4xl text-center">
            <p className="page-hero-kicker">HELP CENTER</p>
            <h1 className="page-hero-title">
              Frequently Asked <GradientText>Questions</GradientText>
            </h1>
            <p className="page-hero-lead">
              Find clear answers to common questions about GreenHabits.
            </p>
          </div>
        </div>
      </section>

      {/* FAQ Content */}
      <section className="py-16">
        <div className="section-wrap max-w-3xl">
          {faqCategories.map((category, categoryIndex) => (
            <div
              key={category.category}
              className="mb-12 fun-surface p-6 sm:p-8"
            >
              <h2 className="mb-6 text-2xl font-semibold text-primary">
                {category.category}
              </h2>
              <Accordion type="single" collapsible className="w-full">
                {category.questions.map((item, questionIndex) => (
                  <AccordionItem
                    key={questionIndex}
                    value={`category-${categoryIndex}-question-${questionIndex}`}
                  >
                    <AccordionTrigger className="text-left text-base font-medium">
                      {item.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                      {item.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          ))}
        </div>
      </section>

      {/* Contact CTA */}
      <section className="py-16">
        <div className="section-wrap max-w-3xl">
          <div className="fun-surface p-8 text-center sm:p-10">
            <h2 className="headline-fun text-2xl font-semibold tracking-tight sm:text-3xl">
              Still have questions?
            </h2>
            <p className="mt-4 text-muted-foreground">
              We are here to help. Reach out to our support team and we will get
              back to you as soon as possible.
            </p>
            <div className="mt-8">
              <Button
                asChild
                size="lg"
                className="rounded-3xl bg-primary text-primary-foreground hover:bg-primary/90"
              >
                <Link href="/contact">Contact Us</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
