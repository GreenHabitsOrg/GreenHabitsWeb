import Link from "next/link";
import { Apple, Smartphone, QrCode, Monitor } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";

export default function DownloadPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <section className="relative overflow-hidden px-6 pb-20 pt-20 sm:pt-24">
        <div className="absolute right-6 top-6 z-0 h-36 w-36 rounded-full bg-secondary/70" />
        <div className="absolute left-6 top-14 z-0 h-44 w-44 rounded-full bg-muted/70" />
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Download GreenHabits
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            Get the app on your preferred platform and start your sustainability
            journey today.
          </p>
        </div>
      </section>

      {/* Platform Cards */}
      <section className="px-6 py-16">
        <div className="mx-auto grid max-w-4xl gap-8 sm:grid-cols-2">
          {/* iOS Card */}
          <Card className="rounded-4xl border-2 border-border/70 bg-card/90 text-center">
            <CardHeader>
              <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-2xl bg-secondary">
                <Apple className="size-8 text-primary" />
              </div>
              <CardTitle className="text-xl">Download on the App Store</CardTitle>
              <CardDescription>Requires iOS 15.0 or later</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Available for iPhone and iPad. Optimized for the latest Apple
                devices with full support for iOS features.
              </p>
            </CardContent>
            <CardFooter className="justify-center">
              <Button
                disabled
                size="lg"
                className="rounded-3xl bg-primary text-primary-foreground hover:bg-primary/90"
              >
                (Coming Soon)
              </Button>
            </CardFooter>
          </Card>

          {/* Android Card */}
          <Card className="rounded-4xl border-2 border-border/70 bg-card/90 text-center">
            <CardHeader>
              <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-2xl bg-secondary">
                <Smartphone className="size-8 text-primary" />
              </div>
              <CardTitle className="text-xl">Get it on Google Play</CardTitle>
              <CardDescription>Requires Android 10 or later</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Available for all Android devices. Designed for a seamless
                experience across phones and tablets.
              </p>
            </CardContent>
            <CardFooter className="justify-center">
              <Button
                disabled
                size="lg"
                className="rounded-3xl bg-primary text-primary-foreground hover:bg-primary/90"
              >
                (Coming Soon)
              </Button>
            </CardFooter>
          </Card>
        </div>
      </section>

      {/* QR Code Section */}
      <section className="px-6 py-16">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-2 flex justify-center">
            <QrCode className="size-8 text-primary" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Scan to Download
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
            Use your phone camera to scan the QR code and go directly to the app
            store.
          </p>
          <div className="mx-auto mt-10 grid max-w-md gap-8 sm:grid-cols-2">
            <div className="flex flex-col items-center gap-4">
              <div className="flex size-40 items-center justify-center rounded-3xl border-2 border-dashed border-border bg-card">
                <p className="text-sm text-muted-foreground">iOS QR Code</p>
              </div>
              <p className="text-sm font-medium">App Store</p>
            </div>
            <div className="flex flex-col items-center gap-4">
              <div className="flex size-40 items-center justify-center rounded-3xl border-2 border-dashed border-border bg-card">
                <p className="text-sm text-muted-foreground">Android QR Code</p>
              </div>
              <p className="text-sm font-medium">Google Play</p>
            </div>
          </div>
        </div>
      </section>

      {/* System Requirements */}
      <section className="px-6 py-16">
        <div className="mx-auto max-w-4xl">
          <div className="mb-2 flex justify-center">
            <Monitor className="size-8 text-primary" />
          </div>
          <h2 className="text-center text-2xl font-bold tracking-tight sm:text-3xl">
            System Requirements
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-center text-muted-foreground">
            Make sure your device meets the minimum requirements for the best
            experience.
          </p>
          <div className="mx-auto mt-10 grid max-w-3xl gap-8 sm:grid-cols-2">
            <Card className="rounded-4xl border-2 border-border/70 bg-card/90">
              <CardHeader>
                <CardTitle>iOS</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <span className="mt-1 block size-1.5 shrink-0 rounded-full bg-primary" />
                    iOS 15.0 or later
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-1 block size-1.5 shrink-0 rounded-full bg-primary" />
                    Compatible with iPhone and iPad
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-1 block size-1.5 shrink-0 rounded-full bg-primary" />
                    Approximately 50 MB of storage
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-1 block size-1.5 shrink-0 rounded-full bg-primary" />
                    Internet connection required
                  </li>
                </ul>
              </CardContent>
            </Card>
            <Card className="rounded-4xl border-2 border-border/70 bg-card/90">
              <CardHeader>
                <CardTitle>Android</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <span className="mt-1 block size-1.5 shrink-0 rounded-full bg-primary" />
                    Android 10 or later
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-1 block size-1.5 shrink-0 rounded-full bg-primary" />
                    Compatible with phones and tablets
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-1 block size-1.5 shrink-0 rounded-full bg-primary" />
                    Approximately 45 MB of storage
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-1 block size-1.5 shrink-0 rounded-full bg-primary" />
                    Internet connection required
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Back to Home */}
      <section className="px-6 pb-16 text-center">
        <Button
          asChild
          className="rounded-3xl border border-[#255938]/70 bg-[#255938] text-primary-foreground hover:bg-[#255938]/90"
        >
          <Link href="/">Back to Home</Link>
        </Button>
      </section>
    </div>
  );
}
