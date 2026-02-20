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
  title: "Naturas Feed ERP",
  description: "Naturas Feed - Yem Üretim ve Yönetim Sistemi",
  keywords: ["ERP", "Naturas Feed", "Yem", "Üretim", "Next.js", "TypeScript"],
  authors: [{ name: "Naturas Feed" }],
  openGraph: {
    title: "Naturas Feed ERP",
    description: "Naturas Feed - Yem Üretim ve Yönetim Sistemi",
    siteName: "Naturas Feed",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Naturas Feed ERP",
    description: "Naturas Feed - Yem Üretim ve Yönetim Sistemi",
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
