import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RHB - Recovery Help Base",
  description: "AI-assisted recovery support and community platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}