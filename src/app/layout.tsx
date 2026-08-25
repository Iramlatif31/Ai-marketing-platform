import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AuthProvider } from "@/features/auth/context/AuthProvider";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: "AI Marketing Platform",
  description: "AI-powered marketing platform for companies, marketing teams, and clients.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
