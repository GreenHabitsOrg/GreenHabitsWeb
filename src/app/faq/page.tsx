import Link from "next/link";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";

const faqCategories = [
  {
    category: "Account & Setup",
    questions: [
      {
        question: "How do I create an account?",
        answer:
          "Download the app and sign up with your email or social media account. The setup takes less than a minute!",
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
    <div className="min-h-screen bg-background text-foreground">
      <section className="relative overflow-hidden px-6 pb-20 pt-20 sm:pt-24">
        <div className="absolute right-6 top-6 z-0 h-36 w-36 rounded-full bg-secondary/70" />
        <div className="absolute left-6 top-14 z-0 h-44 w-44 rounded-full bg-muted/70" />
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Frequently Asked Questions
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            Find answers to common questions about GreenHabits.
          </p>
        </div>
      </section>

      {/* FAQ Content */}
      <section className="px-6 py-16">
        <div className="mx-auto max-w-3xl">
          {faqCategories.map((category, categoryIndex) => (
            <div key={category.category} className="mb-12 rounded-4xl border-2 border-border/70 bg-card/90 p-6 sm:p-8">
              <h2 className="mb-6 text-2xl font-semibold text-primary">
                {category.category}
              </h2>
              <Accordion type="single" collapsible className="w-full">
                {category.questions.map((item, questionIndex) => (
                  <AccordionItem
                    key={questionIndex}
                    value={`category-${categoryIndex}-question-${questionIndex}`}
                  >
                    <AccordionTrigger className="text-left text-base">
                      {item.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground">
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
      <section className="px-6 py-16">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-bold tracking-tight">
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
      </section>

    </div>
  );
}
