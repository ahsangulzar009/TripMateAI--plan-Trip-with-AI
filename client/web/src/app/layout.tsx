import type { Metadata } from "next";
import { Inter, Montserrat, Geist } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { AuthProvider } from "@/hooks/AuthProvider";


const geist = Geist({ subsets: ['latin'], variable: '--font-sans' });
const inter = Inter({ subsets: ["latin"], variable: '--font-inter' });

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ['500', '600', '700', '800'],
  variable: '--font-montserrat'
});


export const metadata: Metadata = {
  metadataBase: new URL("https://yourdomain.com"),
  title: {
    default: "SafarAI | AI Trip Planner",
    template: "%s | SafarAI",
  },
  description:
    "Plan your perfect trip in minutes with SafarAI. Get personalized day-by-day itineraries, budget estimates and travel recommendations powered by AI.",
  alternates: {
    canonical: "./",
  },
  openGraph: {
    title: "SafarAI | AI Trip Planner",
    description: "Personalized travel itineraries powered by AI.",
    url: "./",
    siteName: "SafarAI",
    type: "website",
    images: ["/icon.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "SafarAI | AI Trip Planner",
    description: "Personalized travel itineraries powered by AI.",
    images: ["/icon.png"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={cn("font-sans", geist.variable)}
    >
      <body className={`${inter.variable} ${montserrat.variable} font-sans`}>
        
          <div className="relative min-h-screen overflow-clip bg-linear-to-b from-[#e8f0ff] via-white to-[#f3f7ff] text-slate-900">
           <AuthProvider>{children}</AuthProvider>
          </div>
      </body>
    </html>
  );
}
