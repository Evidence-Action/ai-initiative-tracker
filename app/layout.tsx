import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Initiative Tracker | Evidence Action",
  description: "Every AI idea and project across Evidence Action, from request to deployment.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
