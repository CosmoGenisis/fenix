import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Plus_Jakarta_Sans } from "next/font/google";
import { ClerkProvider } from '@clerk/nextjs'
import { Toaster } from 'sonner'
import { isClerkConfigured } from '@/lib/config'
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["500", "700"],
});

export const metadata: Metadata = {
	title: {
		default: 'Fenix - Personal Finance Manager',
		template: '%s | Fenix',
	},
	description: 'A smart, multi-currency personal finance manager with OCR receipt scanning, investment portfolio tracking, and real-time currency conversion. Track your income, expenses, and financial goals all in one place.',
	keywords: [
		'personal finance',
		'expense tracker',
		'budget manager',
		'investment tracker',
		'multi-currency',
		'financial management',
		'receipt scanner',
		'OCR',
		'portfolio tracker',
	],
	authors: [{ name: 'Abdul Quadir' }],
	creator: 'Abdul Quadir',
	openGraph: {
		type: 'website',
		locale: 'en_US',
		title: 'Fenix - Personal Finance Manager',
		description: 'A smart, multi-currency personal finance manager with OCR receipt scanning and investment portfolio tracking.',
		siteName: 'Fenix',
	},
	twitter: {
		card: 'summary_large_image',
		title: 'Fenix - Personal Finance Manager',
		description: 'A smart, multi-currency personal finance manager with OCR receipt scanning and investment portfolio tracking.',
	},
	robots: {
		index: true,
		follow: true,
	},
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const page = (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} ${plusJakarta.variable} antialiased`}>
        {children}
        <Toaster />
      </body>
    </html>
  )

  // The landing page and /demo remain usable before Clerk is configured.
  // Account-backed routes are redirected to /demo by proxy.ts in that state.
  return isClerkConfigured ? <ClerkProvider>{page}</ClerkProvider> : page
}
