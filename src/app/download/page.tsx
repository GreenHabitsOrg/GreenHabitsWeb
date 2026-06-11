import Image from "next/image";
import Link from "next/link";
import { Apple, Smartphone, QrCode, Monitor } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GradientText } from "@/components/ui/gradient-text";
import { BackgroundGradientAnimation } from "@/components/ui/background-gradient-animation";
import {
    Card,
    CardHeader,
    CardTitle,
    CardDescription,
    CardContent,
    CardFooter,
} from "@/components/ui/card";

export default function DownloadPage() {
    const downloadLink =
        "https://drive.google.com/drive/folders/1j-4Um1iVZtmzlxfaTOYCHZsAg2TXAAEf?usp=sharing";

    return (
        <div className="page-shell">
            {/* Hero blended into the global background (no separate hero panel). */}
            <section className="relative overflow-hidden py-14 sm:py-16">
                <div className="section-wrap">
                    <div className="mx-auto max-w-4xl text-center">
                        <h1 className="page-hero-title text-6xl leading-[1.05] sm:text-7xl">
                            Download <GradientText>GreenHabits</GradientText>
                        </h1>
                        <p className="page-hero-lead text-xl sm:text-2xl">
                            Get the app on your preferred platform and start
                            your sustainability journey today.
                        </p>
                    </div>
                </div>
            </section>

            {/* Platform Cards */}
            <section className="py-16">
                <div className="section-wrap grid max-w-5xl items-center gap-8 md:grid-cols-[1fr_460px_1fr]">
                    {/* iOS Card */}
                    <Card className="relative overflow-hidden text-center">
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0"
                        >
                            <div className="absolute -right-16 -top-20 size-64 rounded-full bg-[radial-gradient(circle_at_30%_30%,rgba(0,255,159,0.42),transparent_62%)] blur-2xl" />
                            <div className="absolute -bottom-24 -left-24 size-72 rounded-full bg-[radial-gradient(circle_at_30%_30%,rgba(179,146,131,0.40),transparent_65%)] blur-2xl" />
                        </div>

                        <CardHeader className="relative">
                            <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-2xl bg-secondary">
                                <Apple className="size-8 text-primary" />
                            </div>
                            <CardTitle className="text-xl">
                                Download on the App Store
                            </CardTitle>
                            <CardDescription>
                                Requires iOS 15.0 or later
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="relative">
                            <p className="text-sm text-muted-foreground">
                                Available for iPhone and iPad. Optimized for the
                                latest Apple devices with full support for iOS
                                features.
                            </p>
                        </CardContent>
                        <CardFooter className="relative justify-center">
                            <Button
                                disabled
                                size="lg"
                                className="rounded-3xl bg-primary text-primary-foreground hover:bg-primary/90"
                            >
                                (Coming Soon)
                            </Button>
                        </CardFooter>
                    </Card>

                    {/* Center mockup */}
                    <div className="mx-auto w-full max-w-[420px] md:w-[460px] md:max-w-none">
                        <div className="relative">
                            <Image
                                src="/mockups/download-phones.png"
                                alt="GreenHabits app mockup"
                                width={1024}
                                height={1024}
                                priority
                                unoptimized
                                className="h-auto w-full drop-shadow-[0_28px_70px_rgba(0,0,0,0.28)]"
                            />
                        </div>
                    </div>

                    {/* Android Card */}
                    <Card className="relative overflow-hidden text-center">
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0"
                        >
                            <div className="absolute -left-16 -top-20 size-64 rounded-full bg-[radial-gradient(circle_at_30%_30%,rgba(197,217,208,0.55),transparent_62%)] blur-2xl" />
                            <div className="absolute -bottom-24 -right-24 size-72 rounded-full bg-[radial-gradient(circle_at_30%_30%,rgba(0,255,159,0.25),transparent_68%)] blur-2xl" />
                        </div>

                        <CardHeader className="relative">
                            <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-2xl bg-secondary">
                                <Smartphone className="size-8 text-primary" />
                            </div>
                            <CardTitle className="text-xl">
                                Test GreenHabits
                            </CardTitle>
                            <CardDescription>
                                Requires Android 10 or later
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="relative">
                            <p className="text-sm text-muted-foreground">
                                Available for all Android devices. Designed for
                                a seamless experience across phones and tablets.
                            </p>
                        </CardContent>
                        <CardFooter className="relative justify-center">
                            <Button asChild size="lg" className="rounded-3xl">
                                <Link
                                    href={downloadLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label="Open Android download folder"
                                >
                                    Download
                                </Link>
                            </Button>
                        </CardFooter>
                    </Card>
                </div>
            </section>

            {/* QR Code Section */}
            <section className="py-16">
                <div className="section-wrap max-w-5xl">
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
                        containerClassName="h-auto w-full rounded-4xl overflow-hidden border border-border/70 shadow-[0_18px_70px_rgba(0,0,0,0.10)]"
                        className="p-8 sm:p-10"
                    >
                        <div className="text-center">
                            <div className="mb-2 flex justify-center">
                                <QrCode className="size-8 text-primary" />
                            </div>
                            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                                Scan to Download
                            </h2>
                            <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
                                Use your phone camera to scan the QR code and
                                download the app.
                            </p>

                            <div className="mx-auto mt-10 grid max-w-md gap-8 sm:grid-cols-2">
                                <div className="flex flex-col items-center gap-4">
                                    <div className="flex size-40 items-center justify-center rounded-3xl border border-border/70 bg-card/70 backdrop-blur-md">
                                        <p className="text-sm text-muted-foreground">
                                            iOS QR (Coming Soon)
                                        </p>
                                    </div>
                                    <p className="text-sm font-medium">
                                        App Store
                                    </p>
                                </div>
                                <div className="flex flex-col items-center gap-4">
                                    <Link
                                        href={downloadLink}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label="Open Android download folder"
                                        className="flex size-40 items-center justify-center rounded-3xl border border-border/70 bg-card/70 backdrop-blur-md shadow-sm transition hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                                    >
                                        <Image
                                            src="/qr-code.png"
                                            alt="Download QR code"
                                            width={160}
                                            height={160}
                                            className="h-auto w-28 sm:w-32"
                                        />
                                    </Link>
                                    <p className="text-sm font-medium">
                                        Preview Android App
                                    </p>
                                </div>
                            </div>
                        </div>
                    </BackgroundGradientAnimation>
                </div>
            </section>

            {/* System Requirements */}
            <section className="py-16">
                <div className="section-wrap max-w-4xl">
                    <div className="mb-2 flex justify-center">
                        <Monitor className="size-8 text-primary" />
                    </div>
                    <h2 className="text-center text-2xl font-bold tracking-tight sm:text-3xl">
                        System Requirements
                    </h2>
                    <p className="mx-auto mt-4 max-w-xl text-center text-muted-foreground">
                        Make sure your device meets the minimum requirements for
                        the best experience.
                    </p>
                    <div className="mx-auto mt-10 grid max-w-3xl gap-8 sm:grid-cols-2">
                        <Card>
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
                        <Card>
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
            <section className="pb-16 text-center">
                <div className="section-wrap">
                    <Button
                        asChild
                        className="rounded-3xl border border-white/12 bg-[var(--hero-forest)] text-primary-foreground hover:brightness-95"
                    >
                        <Link href="/">Back to Home</Link>
                    </Button>
                </div>
            </section>
        </div>
    );
}
