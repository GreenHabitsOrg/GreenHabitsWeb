import Link from "next/link";
import { Leaf, CheckCircle, Gift, BarChart3, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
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
    title: "Social Leaderboards",
    description:
      "Compete with friends, join community challenges, and climb the global sustainability rankings.",
  },
];

const stats = [
  { value: "50K+", label: "Active Users" },
  { value: "2M+", label: "Eco Actions Logged" },
  { value: "500 Tons", label: "CO\u2082 Saved" },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-green-50 to-background px-6 py-24 sm:py-32">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-8 flex justify-center">
            <div className="rounded-full bg-green-100 p-4">
              <Leaf className="size-12 text-green-600" />
            </div>
          </div>
          <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
            Turn Green Habits into Real Rewards
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">
            GreenHabits gamifies sustainable living — track your eco-friendly
            actions, earn points, compete with friends, and make a real
            difference.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button
              asChild
              size="lg"
              className="bg-green-600 text-white hover:bg-green-700"
            >
              <Link href="/download">Download Now</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="#features">Learn More</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="px-6 py-24 sm:py-32">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Everything You Need to Live Sustainably
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Powerful features designed to make sustainable living easy,
              rewarding, and fun.
            </p>
          </div>
          <div className="mx-auto mt-16 grid max-w-5xl gap-6 sm:grid-cols-2">
            {features.map((feature) => (
              <Card key={feature.title} className="border-green-100">
                <CardHeader>
                  <div className="mb-2 flex size-10 items-center justify-center rounded-lg bg-green-100">
                    <feature.icon className="size-5 text-green-600" />
                  </div>
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                  <CardDescription>{feature.description}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Social Proof Section */}
      <section className="bg-green-50 px-6 py-24 sm:py-32">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Join Our Growing Community
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Thousands of people are already making a difference with
              GreenHabits.
            </p>
          </div>
          <div className="mx-auto mt-16 grid max-w-4xl gap-8 sm:grid-cols-3">
            {stats.map((stat) => (
              <Card key={stat.label} className="text-center">
                <CardContent className="pt-6">
                  <p className="text-4xl font-bold text-green-600">
                    {stat.value}
                  </p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {stat.label}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-6 py-24 sm:py-32">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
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
              className="bg-green-600 text-white hover:bg-green-700"
            >
              <Link href="/download">Download GreenHabits</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
