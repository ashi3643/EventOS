import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EventOS — Event operations, in control",
  description: "The operations workspace for event planners and teams.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}