import type { Metadata } from "next"
import "./globals.css"
import { Navbar } from "@/components/Navbar"
import { CustomCursor } from "@/components/ui/custom-cursor"
import { CursorSpotlight } from "@/components/ui/cursor-spotlight"

export const metadata: Metadata = {
  title: "Armor – Financial Conversation Intelligence",
  description: "Transform everyday financial conversations into structured, actionable intelligence. Built for India.",
  keywords: ["finance", "AI", "conversation", "EMI", "SIP", "loan", "India"],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet" />
      </head>
      <body>
        <CustomCursor />
        <CursorSpotlight />
        <Navbar />
        <main className="min-h-screen">{children}</main>
      </body>
    </html>
  )
}
