import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/contexts/ToastContext";
import { GamificationProvider } from "@/contexts/GamificationContext";
import { AuthProvider } from "@/contexts/AuthContext";

const inter = Inter({
    subsets: ["latin"],
    weight: ["300", "400", "500", "600", "700", "800"],
    variable: "--font-inter",
});

export const metadata: Metadata = {
    title: "Life Dashboard — Krish",
    description: "Personal life tracking dashboard — sleep, study, gym, habits, mood, money, and more.",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en" className={inter.variable}>
            <head>
                <link rel="manifest" href="/manifest.json" />
                <meta name="theme-color" content="#050d1a" />
                <meta name="apple-mobile-web-app-capable" content="yes" />
                <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
                <meta name="apple-mobile-web-app-title" content="Life Dashboard" />
                <link rel="apple-touch-icon" href="/icons/icon-192.png" />
                <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
            </head>
            <body style={{ fontFamily: "var(--font-inter, Inter, system-ui, sans-serif)" }}>
                <AuthProvider>
                    <ToastProvider>
                        <GamificationProvider>
                            {children}
                        </GamificationProvider>
                    </ToastProvider>
                </AuthProvider>
            </body>
        </html>
    );
}
