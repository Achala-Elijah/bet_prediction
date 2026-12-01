import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Baron Betting Tips — Expert Football Predictions",
    template: "%s · Baron Betting Tips",
  },
  description:
    "Free daily football predictions plus premium VIP and VVIP fixed-odds slips. Unlock expert picks with manual MoMo payment.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#05080f",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="bg-grid min-h-screen antialiased">
        {children}
        <Toaster
          theme="dark"
          position="top-center"
          richColors
          closeButton
          toastOptions={{
            style: { background: "#0b1220", border: "1px solid #1b2637", color: "#f2f5fa" },
          }}
        />
      </body>
    </html>
  );
}