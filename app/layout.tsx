import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VR Scene Editor",
  description: "A full-stack 3D scene editor with session auth and persistence."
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
