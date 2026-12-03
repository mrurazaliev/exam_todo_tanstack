import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "./provider";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html >
      <body className="min-h-full flex flex-col">
        <Providers>
        {children} 
        </Providers>
        </body>
    </html>
  );
}
