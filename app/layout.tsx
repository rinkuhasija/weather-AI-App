import type { Metadata } from "next"
import "./globals.css"
import ThemeProviderWrapper from "@/components/ThemeProviderWrapper"
import ThemeToggle from "@/components/ThemeToggle"

export const metadata: Metadata = {
  title: "Weather Predictor",
  description:
    "Track favorite cities and turn live Open-Meteo forecasts into actionable daily clothing and rain advice.",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProviderWrapper>
          <div className="min-h-screen text-foreground relative transition-colors duration-700 motion-reduce:transition-none">
            <header className="px-4 py-4 max-w-7xl mx-auto flex justify-between items-center">
              <h1 className="text-2xl font-bold tracking-tight">Weather Predictor</h1>
              <div className="flex items-center gap-2">
                <ThemeToggle />
              </div>
            </header>
            <main className="max-w-7xl mx-auto px-4 pb-8">{children}</main>
          </div>
        </ThemeProviderWrapper>
      </body>
    </html>
  )
}
