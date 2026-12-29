import type { Metadata, Viewport } from "next";
import { Libre_Franklin, Source_Serif_4 } from "next/font/google";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import DemoNotice from "@/components/platform/DemoNotice";
import { currentUser, homeFor } from "@/lib/auth";
import "./globals.css";

const sans = Libre_Franklin({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const serif = Source_Serif_4({ subsets: ["latin"], variable: "--font-serif", display: "swap" });

export const metadata: Metadata = {
  title: {
    default: "Embee Special Situations",
    template: "%s | Embee Special Situations",
  },
  description:
    "Get funds to respond to your special situation in two days, without showing your name.",
};

export const viewport: Viewport = { themeColor: "#2a040b" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  return (
    <html lang="en-IN" className={`${sans.variable} ${serif.variable}`} data-scroll-behavior="smooth">
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Header home={user ? homeFor(user) : undefined} />
        <DemoNotice />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
