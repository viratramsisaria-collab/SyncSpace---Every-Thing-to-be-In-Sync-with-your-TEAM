
import "./globals.css";

export const metadata = {
  title: "SyncSpace",
  description:
    "A real-time collaborative workspace for chat, tasks, and code.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-background font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
