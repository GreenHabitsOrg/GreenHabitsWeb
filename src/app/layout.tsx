import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Toaster } from "@/components/ui/sonner";
import { Providers } from "@/lib/context/providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "GreenHabits - Turn Green Habits into Real Rewards",
  description:
    "GreenHabits is an eco-friendly app that rewards you for building sustainable habits. Track your green actions, earn points, and make a real impact on the environment.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.__ENV__ = {
                FIREBASE_API_KEY: "${process.env.FIREBASE_API_KEY || ''}",
                FIREBASE_AUTH_DOMAIN: "${process.env.FIREBASE_AUTH_DOMAIN || ''}",
                FIREBASE_PROJECT_ID: "${process.env.FIREBASE_PROJECT_ID || ''}",
                FIREBASE_STORAGE_BUCKET: "${process.env.FIREBASE_STORAGE_BUCKET || ''}",
                FIREBASE_MESSAGING_SENDER_ID: "${process.env.FIREBASE_MESSAGING_SENDER_ID || ''}",
                FIREBASE_APP_ID: "${process.env.FIREBASE_APP_ID || ''}",
              };
            `,
          }}
        />

      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased select-none`}
      >
        <Providers>
          <div className="relative flex min-h-screen flex-col">
            <div className="global-bg-effects" aria-hidden="true">
              <div className="blob blob-1" />
              <div className="blob blob-2" />
              <div className="blob blob-3" />
              <div className="blob blob-4" />
              <div className="ring ring-1" />
              <div className="ring ring-2" />
              <div className="ring ring-3" />
              <div className="sparkles" />
            </div>
            <Navbar />
            <div className="site-header-spacer" aria-hidden="true" />

            <div className="main-background relative z-10 flex-grow">
              <main className="relative z-10">{children}</main>
              <Footer />
            </div>
          </div>
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
