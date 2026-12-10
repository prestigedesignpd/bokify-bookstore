import type { Transition } from 'framer-motion'

export const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const

export const editorialTransition: Transition = {
  duration: 0.55,
  ease: EDITORIAL_EASE,
}

export const tactileSpring: Transition = {
  type: 'spring',
  stiffness: 320,
  damping: 26,
  mass: 0.8,
}

export const defaultViewport = {
  once: true,
  amount: 0.16,
} as const
