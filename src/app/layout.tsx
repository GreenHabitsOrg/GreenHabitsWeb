import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { Providers } from "@/lib/context/providers";
import { AppChrome } from "@/components/layout/app-chrome";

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
        <link rel="icon" type="image/png" href="/icon.png" />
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
        className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased select-none`}
      >
        <Providers>
          <AppChrome>{children}</AppChrome>
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
