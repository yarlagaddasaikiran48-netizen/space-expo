import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import ReduxProvider from "./provider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});


export const metadata: Metadata = {
  title: "Space Expo — Realtime Visualization",
  description: "Space Expo is a real-time visualization of asteroid orbits using Spacekit.js. Explore the solar system and see how asteroids move in their orbits around the sun.",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://spaceexpo.local", // Replace with your actual domain
    title: "Space Expo — Realtime Visualization",
    description: "Space Expo is a real-time visualization of asteroid orbits using Spacekit.js. Explore the solar system and see how asteroids move in their orbits around the sun.",
    siteName: "Space Expo",
    images: [
      {
        url: "/og-image.png", // Ensure you have an image at public/og-image.png
        width: 1200,
        height: 630,
        alt: "Space Expo Interface Preview",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Space Expo — Realtime Visualization",
    description: "Space Expo is a real-time visualization of asteroid orbits using Spacekit.js.",
    creator: "@rohithyarramala", // Your Twitter handle
    images: ["/og-image.png"],
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/shortcut-icon.png",
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ReduxProvider>{children}</ReduxProvider>
      </body>
    </html>
  );

}
