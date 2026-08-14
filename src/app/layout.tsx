import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "TankHaul Pro — move operations for aquarium professionals",
    template: "%s · TankHaul Pro",
  },
  description:
    "Scope the system, decide if it can be moved, plan the water, crew and containers, run move day on a phone, and hand the customer a record that proves what happened.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-dvh font-sans">{children}</body>
    </html>
  );
}
