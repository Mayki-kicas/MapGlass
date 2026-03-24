import "./globals.css";
import { Providers } from "./providers";

export const metadata = {
  title: "Map Kit Demo",
  description: "Demo Next.js App Router + TanStack Query + Map Kit",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
