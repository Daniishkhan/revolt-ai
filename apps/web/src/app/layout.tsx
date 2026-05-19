import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rebolt Mini Runtime",
  description: "Governed internal app generation runtime demo."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
