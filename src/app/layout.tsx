import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Teko } from "next/font/google";
import "./globals.css";
import SmoothScrollProvider from "@/components/SmoothScrollProvider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SplashIntro from "@/components/SplashIntro";
import ClickSparks from "@/components/ClickSparks";
import CustomCursor from "@/components/CustomCursor";
import { PageTransitionProvider } from "@/components/PageTransition";
import RegisterGateModal from "@/components/RegisterGateModal";
import VisitorTracker from "@/components/VisitorTracker";

/* Two freely licensed (SIL OFL) font families: Teko display + Plus Jakarta Sans body */
const teko = Teko({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-teko",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
});

export const metadata: Metadata = {
  title: "CODEATHON'27 | Collegiate Build Relay",
  description:
    "CODEATHON'27 — a multi-track hackathon relay where teams take ideas from concept to working prototype.",
  icons: {
    icon: "/images/logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${teko.variable} ${plusJakartaSans.variable}`}
    >
      <body className="min-h-screen bg-[var(--cream)] text-[var(--ink)] antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-xl focus:border-2 focus:border-[var(--charcoal)] focus:bg-[var(--mustard)] focus:px-4 focus:py-2 focus:text-xs focus:font-extrabold focus:text-[var(--charcoal)]"
        >
          Skip to content
        </a>
        <PageTransitionProvider>
          <SplashIntro />
          <ClickSparks />
          <CustomCursor />
          <SmoothScrollProvider>
            <Navbar />
            <VisitorTracker />
            <RegisterGateModal />
            <main id="main-content" tabIndex={-1} className="outline-none">
              {children}
            </main>
            <Footer />
          </SmoothScrollProvider>
        </PageTransitionProvider>
      </body>
    </html>
  );
}
