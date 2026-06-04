import Link from "next/link";
import { Leaf, CheckCircle, Gift, BarChart3, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BackgroundGradientAnimation } from "@/components/ui/background-gradient-animation";
import { ScreenshotGallery } from "@/components/showcase/screenshot-gallery";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

const features = [
  {
    icon: CheckCircle,
    title: "Daily Eco Tasks",
    description:
      "Track your sustainable actions and build lasting green habits with personalized daily challenges.",
  },
  {
    icon: Gift,
    title: "Reward Store",
    description:
      "Redeem your earned Eco Points for real-world rewards from our sustainable brand partners.",
  },
  {
    icon: BarChart3,
    title: "CO\u2082 Tracking",
    description:
      "See your real impact with detailed statistics on your carbon savings and environmental contribution.",
  },
  {
    icon: Trophy,
    title: "Achievements",
    description:
      "Unlock milestones as you stay consistent and build sustainable habits over time.",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-transparent text-foreground">
      <section
        id="home-hero"
        className="hero-forest relative overflow-hidden px-6 pb-20 pt-16 sm:pt-24"
      >
        {/* Cute hoverable shapes (CSS only). They sit behind the hero text. */}
        <div className="hero-shape hero-shape-1" aria-hidden="true" />
        <div className="hero-shape hero-shape-2" aria-hidden="true" />
        <div className="hero-shape hero-shape-3" aria-hidden="true" />
        <div className="hero-shape hero-shape-4" aria-hidden="true" />

        <div className="relative z-10 mx-auto max-w-5xl">
          <h1 className="text-4xl font-semibold tracking-tight text-[#F5EFE6] sm:text-6xl">
            Turn green habits into
            <span className="hero-highlight block font-bold text-[#F5EFE6]">daily progress</span>
          </h1>
          <p className="hero-muted mt-4 max-w-2xl text-lg">
            A calm, rewarding experience that helps users stay consistent with
            sustainable actions.
          </p>

          <div className="mt-8 flex flex-col gap-4 sm:flex-row">
            <Button
              asChild
              size="lg"
              className="rounded-3xl bg-primary px-8 text-primary-foreground hover:bg-primary/90"
            >
              <Link href="/download">Download Now</Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="rounded-3xl border-primary/40 bg-card text-primary hover:bg-secondary"
            >
              <Link href="#features">Learn More</Link>
            </Button>
          </div>
        </div>
      </section>

      <section id="features" className="px-6 py-12 sm:py-16">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-left sm:text-center">
            <p className="text-lg font-semibold text-muted-foreground">🌍 FEATURE HIGHLIGHTS</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              Showcase the core experiences from the GreenHabits app
            </h2>
          </div>
          <div className="mx-auto mt-16 grid max-w-5xl gap-6 sm:grid-cols-2">
            {features.map((feature) => (
              <Card key={feature.title} className="rounded-4xl border-2 border-border/80 bg-card/90">
                <CardHeader>
                  <div className="mb-2 flex size-12 items-center justify-center rounded-2xl bg-secondary">
                    <feature.icon className="size-6 text-primary" />
                  </div>
                  <CardTitle className="text-2xl">{feature.title}</CardTitle>
                  <CardDescription>{feature.description}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-10 sm:py-16">
        <BackgroundGradientAnimation
          gradientBackgroundStart="#F5EFE6"
          gradientBackgroundEnd="#F5EFE6"
          firstColor="37, 89, 56"
          secondColor="179, 146, 131"
          thirdColor="197, 217, 208"
          fourthColor="215, 178, 109"
          fifthColor="104, 150, 126"
          pointerColor="37, 89, 56"
          size="95%"
          blendingValue="soft-light"
          containerClassName="h-auto w-full rounded-none border-0"
          className="py-10 sm:py-16"
        >
          <div className="mx-auto max-w-6xl px-6">
            <h2 className="text-4xl font-bold tracking-tight text-primary sm:text-5xl">
              Growing GreenHabits community
            </h2>
            <p className="mt-2 max-w-2xl text-muted-foreground">
              Explore the mobile app experience through the latest showcase
              screens.
            </p>
          </div>

          <div className="mx-auto mt-10 max-w-[1400px] px-4 sm:px-8">
            <ScreenshotGallery />
          </div>
        </BackgroundGradientAnimation>
      </section>

      {/* CTA Section */}
      <section className="px-6 py-16 sm:py-20">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-4 flex justify-center">
            <Leaf className="size-8 text-primary" />
          </div>
          <h2 className="text-3xl font-bold tracking-tight text-primary sm:text-4xl">
            Ready to Make a Difference?
          </h2>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            Download GreenHabits today and start turning your everyday actions
            into real environmental impact.
          </p>
          <div className="mt-10">
            <Button
              asChild
              size="lg"
              className="rounded-3xl bg-primary px-8 text-primary-foreground hover:bg-primary/90"
            >
              <Link href="/download">Download GreenHabits</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
