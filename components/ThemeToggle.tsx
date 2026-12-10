"use client"

import React, { useSyncExternalStore } from "react"
import { useTheme } from "next-themes"
import { motion, useReducedMotion } from "framer-motion"
import { Moon, Sun } from "lucide-react"
import { Button } from "@/components/ui/button"

const emptySubscribe = () => () => {}

export default function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()
  const shouldReduceMotion = useReducedMotion()
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  )

  const isDark = mounted ? resolvedTheme === "dark" : true
  const nextTheme = isDark ? "light" : "dark"

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={() => setTheme(nextTheme)}
      aria-label={`Switch to ${nextTheme} mode`}
      className="gap-2 bg-card/80 backdrop-blur-sm motion-reduce:transition-none"
    >
      <motion.span
        key={isDark ? "sun" : "moon"}
        initial={shouldReduceMotion ? false : { opacity: 0.4, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={
          shouldReduceMotion
            ? { duration: 0 }
            : { duration: 0.15, ease: [0.16, 1, 0.3, 1] }
        }
        className="inline-flex shrink-0"
      >
        {isDark ? (
          <Sun className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Moon className="h-4 w-4" aria-hidden="true" />
        )}
      </motion.span>
      <span className="w-9 text-left">{isDark ? "Light" : "Dark"}</span>
    </Button>
  )
}
