import type { Metadata } from "next";
import { Toaster } from "sonner";
import { Navbar } from "@/components/layout/Navbar";
import "./globals.css";

export const metadata: Metadata = {
  title: "ErrorLens — Debug Smarter, Ship Faster",
  description:
    "A browser-based debugging assistant for JavaScript, TypeScript, React, Next.js, and Node.js developers. Paste your error, get a structured diagnosis instantly.",
  keywords: [
    "debugging",
    "JavaScript",
    "TypeScript",
    "React",
    "Next.js",
    "Node.js",
    "error analysis",
    "stack trace",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col antialiased">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Toaster
          position="bottom-right"
          theme="dark"
          toastOptions={{
            style: {
              background: '#0f1118',
              border: '1px solid #1e2340',
              color: '#e8ecf4',
              fontFamily: "'Inter', system-ui, sans-serif",
            },
          }}
        />
      </body>
    </html>
  );
}
