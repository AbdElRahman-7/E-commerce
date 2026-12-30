import type { Metadata } from "next";
import Providers from "./providers";

export const metadata: Metadata = {
  title: "E-commerce Storefront and Dashboard",
  description:
    "A clothing storefront and admin dashboard built with Next.js, TypeScript, and Material UI.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
