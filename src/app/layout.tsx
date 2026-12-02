import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import "./color-schemes.css";
import { QueryProvider } from "@/components/QueryProvider";
import { StatusBar } from "@/components/StatusBar";
import { themeInitScript } from "@/lib/theme";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Kanban Board",
  description: "A drag-and-drop Kanban board for managing tasks",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // suppressHydrationWarning: themeInitScript sets the `dark` class and
    // data-scheme on <html> before React hydrates, so they differ from the
    // server's HTML on purpose.
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body
        className={`${inter.className} flex h-screen flex-col bg-gray-100 text-gray-900 antialiased dark:bg-gray-950 dark:text-gray-100`}
      >
        <QueryProvider>
          {/* Pages fill the space above the status bar and scroll inside it */}
          <div className="min-h-0 flex-1 overflow-auto">{children}</div>
          <StatusBar />
        </QueryProvider>
      </body>
    </html>
  );
}
