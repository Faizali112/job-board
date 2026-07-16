import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { JobsProvider } from "@/lib/store";
import { ToastProvider } from "@/components/Toaster";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CommandPalette } from "@/components/CommandPalette";
import { ParticleField } from "@/components/ParticleField";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "HireBase — Find your next role",
    template: "%s · HireBase",
  },
  description:
    "HireBase is a modern job board: search curated tech roles, filter by salary, location and experience, save jobs and apply in minutes.",
  keywords: ["jobs", "careers", "tech jobs", "job board", "hiring", "India"],
};

/**
 * Applies the saved theme before first paint to prevent a light/dark flash.
 * Runs inline in <head>; must stay dependency-free.
 */
const themeInitScript = `
try {
  var t = localStorage.getItem('hirebase.theme');
  if (t === 'dark' || (!t && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    document.documentElement.classList.add('dark');
  }
} catch (e) {}
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body suppressHydrationWarning className="flex min-h-full flex-col">
        <ParticleField />
        <ToastProvider>
          <JobsProvider>
            <Navbar />
            <main className="relative z-10 flex-1">{children}</main>
            <Footer />
            <CommandPalette />
          </JobsProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
