import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { site } from "@/lib/data";
import "./globals.css";

/** Anek, by Ek Type in Mumbai. Latin subset; see AnekLatin-OFL.txt. */
const anek = localFont({
  src: "./fonts/AnekLatin.woff2",
  variable: "--font-anek",
  weight: "100 800",
  display: "swap",
  declarations: [{ prop: "font-stretch", value: "75% 125%" }],
});

const description =
  "Full stack software engineer, backend first. Django, Python, Kafka and React/Next.js. M.Eng, Concordia University. Based in Mumbai, open to work.";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name}, ${site.role}`, template: `%s · ${site.name}` },
  description,
  keywords: [
    "Sameer Kamble", "full stack developer", "software engineer", "backend engineer",
    "Django", "Python", "Kafka", "Next.js", "React", "Mumbai", "portfolio",
  ],
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  openGraph: {
    type: "website",
    locale: "en_US",
    url: site.url,
    siteName: site.name,
    title: `${site.name}, ${site.role}`,
    description,
  },
  twitter: { card: "summary_large_image", title: `${site.name}, ${site.role}`, description },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: "#cfe0ee" };

/**
 * The sky matches Mumbai's: day from 06:30 to 18:30 IST, night otherwise, unless the
 * visitor has picked one. Runs before first paint so there is no flash.
 */
const skyScript = `(function(){var d=document.documentElement,s;try{s=localStorage.getItem("sky")}catch(e){}if(s!=="day"&&s!=="night"){var m=(Date.now()/6e4+330)%1440;s=m>=390&&m<1110?"day":"night"}d.dataset.sky=s})()`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={anek.variable} data-sky="day" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: skyScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
