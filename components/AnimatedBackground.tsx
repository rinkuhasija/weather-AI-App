"use client"

import React from "react"
import { motion, useReducedMotion } from "framer-motion"
import { describeWeatherCode } from "@/utils/formatter"

export default function AnimatedBackground({ weather }: { weather?: number }) {
  const shouldReduceMotion = useReducedMotion()
  const { category } = describeWeatherCode(weather)

  let bgGradient =
    "from-sky-100 via-sky-50 to-slate-50 dark:from-sky-950 dark:via-slate-950 dark:to-slate-950"

  if (category === "rain" || category === "storm") {
    bgGradient =
      "from-slate-200 via-slate-100 to-slate-50 dark:from-slate-900 dark:via-slate-950 dark:to-black"
  } else if (category === "cloudy" || category === "fog") {
    bgGradient =
      "from-slate-200 via-sky-100 to-slate-50 dark:from-slate-800 dark:via-sky-950 dark:to-slate-950"
  } else if (category === "clear") {
    bgGradient =
      "from-sky-200 via-sky-50 to-white dark:from-sky-900 dark:via-slate-950 dark:to-slate-950"
  } else if (category === "snow") {
    bgGradient =
      "from-sky-100 via-slate-50 to-white dark:from-slate-800 dark:via-slate-900 dark:to-slate-950"
  }

  return (
    <motion.div
      aria-hidden="true"
      className={`fixed inset-0 -z-10 bg-gradient-to-b transition-colors duration-700 motion-reduce:transition-none ${bgGradient}`}
      initial={shouldReduceMotion ? false : { opacity: 0.7 }}
      animate={{ opacity: 1 }}
      transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.6, ease: "easeOut" }}
    />
  )
}
