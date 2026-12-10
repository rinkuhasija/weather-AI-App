"use client"

import React from "react"
import { ThemeProvider } from "next-themes"
import { MotionConfig } from "framer-motion"

export default function ThemeProviderWrapper({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </ThemeProvider>
  )
}
