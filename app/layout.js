import "./globals.css";
import Header from "@/components/Header";

export const metadata = {
  title: "MMS 2026–2028 Placement Notifications",
  description: "Live and past placement opportunities for MMS 2026–2028, sorted by deadline.",
};

export const viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700&family=Public+Sans:wght@400;500;600&display=swap"
        />
      </head>
      <body>
        <Header />
        <main className="container">{children}</main>
        <footer className="container footer">
          <p>MMS 2026–2028 placement notifications. Deadlines are shown in Indian Standard Time.</p>
        </footer>
      </body>
    </html>
  );
}
