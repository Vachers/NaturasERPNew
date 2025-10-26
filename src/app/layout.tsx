import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "next-themes";
import { AuthProvider } from "@/components/auth/auth-provider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Pareto Global Trading ERP",
  description: "Pareto Global Trading için gelişmiş ERP-CRM sistemi",
  keywords: ["ERP", "CRM", "Pareto", "Trading", "Next.js", "TypeScript"],
  authors: [{ name: "Pareto Global Trading" }],
  openGraph: {
    title: "Pareto Global Trading ERP",
    description: "Gelişmiş ERP-CRM sistemi",
    url: "https://pareto.com",
    siteName: "Pareto Global Trading",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Pareto Global Trading ERP",
    description: "Gelişmiş ERP-CRM sistemi",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          <AuthProvider>
            {children}
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
