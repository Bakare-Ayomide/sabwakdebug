import type { Metadata } from "next";
import { Inter, Lora } from "next/font/google";
import "./globals.css";
import Head from "next/head";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const lora = Lora({
  subsets: ["latin"],
  variable: "--font-lora",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    template: "%s | SabiWaka",
    default: "SabiWaka - Premium Health Supplements & Medical Products",
  },
  description: "SabiWaka offers IP-protected health supplements and pharmaceutical products. Quality and trust in every bottle.",
  icons: {
    icon: "/logo_1.png",
    apple: "/logo_1.png",
  },
};


import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Toaster } from "@/components/ui/sonner";
import { GlobalModal } from "@/components/ui/global-modal";
import { AuthProvider } from "@/components/providers/session-provider";
import { PostHogContextProvider } from "@/components/providers/posthog-provider";
import { JivoChatWidget } from "@/components/providers/jivo-chat-widget";


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${lora.variable} antialiased`}
    >
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <body className="min-h-screen bg-background font-sans flex flex-col">
        <AuthProvider>
          <PostHogContextProvider>
            <Header />
            <main className="flex-1">
              {children}
            </main>
            <Footer />
            <Toaster />
            <GlobalModal />
          </PostHogContextProvider>
        </AuthProvider>
        <JivoChatWidget />
      </body>


    </html>
  );
}
