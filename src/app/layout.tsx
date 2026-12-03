import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HACK THE MAINFRAME // ZERO PROTOCOL 2089",
  description:
    "3D First-Person Cyberpunk Hacking Adventure. Break the Code. Bypass the System. Control the Network.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-[#030712] text-slate-100 antialiased selection:bg-cyan-500/30 selection:text-cyan-200">
        {children}
      </body>
    </html>
  );
}
