import type { MouseEvent } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { EDITORIAL_EASE, tactileSpring } from '@/lib/motion'

type AuthIllustrationProps = {
  filledCount?: number
  totalCount?: number
  isReady?: boolean
}

export function AuthIllustration({
  filledCount = 0,
  totalCount = 2,
  isReady = false,
}: AuthIllustrationProps) {
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)

  const smoothX = useSpring(pointerX, { stiffness: 120, damping: 20 })
  const smoothY = useSpring(pointerY, { stiffness: 120, damping: 20 })

  const cardX = useTransform(smoothX, [-1, 1], [-8, 8])
  const cardY = useTransform(smoothY, [-1, 1], [-6, 6])

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    pointerX.set(((event.clientX - rect.left) / rect.width) * 2 - 1)
    pointerY.set(((event.clientY - rect.top) / rect.height) * 2 - 1)
  }

  const handleMouseLeave = () => {
    pointerX.set(0)
    pointerY.set(0)
  }

  const barCount = Math.max(2, Math.min(4, totalCount))

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.55, ease: EDITORIAL_EASE }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative mx-auto flex w-full max-w-[270px] items-center justify-center sm:max-w-sm"
    >
      <svg
        viewBox="0 0 420 340"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-auto w-full"
        aria-hidden="true"
      >
        {/* Soft sage backdrop blob */}
        <motion.path
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
          d="M52 214C44 134 102 64 188 52C274 40 364 96 376 178C388 260 322 300 218 300C114 300 60 294 52 214Z"
          fill="#EDF4F0"
        />

        {/* Desk baseline ink draw */}
        <motion.line
          x1="34"
          y1="298"
          x2="386"
          y2="298"
          stroke="#0D1110"
          strokeWidth="3"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
        />

        {/* Floating Interactive Profile Card */}
        <motion.g
          style={{ x: cardX, y: cardY }}
          animate={{ y: [-3, 3, -3] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        >
          <rect
            x="208"
            y="58"
            width="136"
            height="176"
            rx="14"
            fill="#FFFFFF"
            stroke="#0D1110"
            strokeWidth="2.5"
          />

          {/* Gold Bookmark drops down when form is ready */}
          <motion.path
            d="M218 58H232V84L225 78L218 84V58Z"
            fill="#D99B26"
            initial={false}
            animate={{
              y: isReady ? 0 : -10,
              opacity: isReady ? 1 : 0.45,
            }}
            transition={tactileSpring}
          />

          <circle
            cx="276"
            cy="58"
            r="26"
            fill="#FFFFFF"
            stroke="#0D1110"
            strokeWidth="2.5"
          />
          <circle cx="276" cy="52" r="9" fill="#0E7C4D" />
          <path
            d="M261 73C264 66 269 63 276 63C283 63 288 66 291 73"
            fill="#0E7C4D"
          />

          {/* Form-reactive Progress Bars */}
          {Array.from({ length: barCount }, (_, idx) => {
            const isFilled = idx < filledCount
            const yPos = barCount === 4 ? 98 + idx * 20 : 108 + idx * 28
            return (
              <motion.rect
                key={idx}
                x="232"
                y={yPos}
                width="88"
                height={barCount === 4 ? 11 : 14}
                rx="6"
                initial={false}
                animate={{
                  fill: isFilled ? '#0E7C4D' : '#DCE4E0',
                  scaleX: isFilled ? 1 : 0.94,
                }}
                transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
              />
            )
          })}

          {/* Action Pill inside Card illuminates brightly when ready */}
          <motion.rect
            x="246"
            y="186"
            width="60"
            height="22"
            rx="11"
            initial={false}
            animate={{
              fill: isReady ? '#0E7C4D' : '#0D1110',
              scale: isReady ? 1.06 : 1,
            }}
            transition={tactileSpring}
          />
        </motion.g>

        {/* Reader Character */}
        <motion.g
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.55, delay: 0.12, ease: EDITORIAL_EASE }}
        >
          <path
            d="M108 214C108 182 132 164 162 164C192 164 216 182 216 214V268H108V214Z"
            fill="#0E7C4D"
            stroke="#0D1110"
            strokeWidth="2.5"
          />
          <path d="M144 164H180L174 268H150L144 164Z" fill="#0D1110" />
          <rect
            x="154"
            y="144"
            width="16"
            height="22"
            rx="6"
            fill="#FFFFFF"
            stroke="#0D1110"
            strokeWidth="2.5"
          />
          <circle
            cx="162"
            cy="124"
            r="24"
            fill="#FFFFFF"
            stroke="#0D1110"
            strokeWidth="2.5"
          />
          <path
            d="M138 118C138 100 152 90 170 92C184 94 192 104 190 116C180 112 162 110 148 118L138 124V118Z"
            fill="#0D1110"
          />
          <circle cx="155" cy="124" r="2.2" fill="#0D1110" />
          <circle cx="169" cy="124" r="2.2" fill="#0D1110" />
          <path
            d="M157 134C160 137 165 137 168 134"
            stroke="#0D1110"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </motion.g>

        {/* Open Laptop */}
        <motion.g
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.18, ease: EDITORIAL_EASE }}
        >
          <path
            d="M156 232H248L238 296H146L156 232Z"
            fill="#FFFFFF"
            stroke="#0D1110"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <circle cx="197" cy="264" r="6" fill="#0D1110" />
          <path
            d="M104 296H246"
            stroke="#0D1110"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </motion.g>

        {/* Botanical Plant Accent with gentle sway */}
        <motion.g
          animate={{ rotate: [-1.5, 1.5, -1.5] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '355px 296px' }}
        >
          <path
            d="M342 296H368L372 268H338L342 296Z"
            fill="#FFFFFF"
            stroke="#0D1110"
            strokeWidth="2.2"
          />
          <path
            d="M355 268V232"
            stroke="#0D1110"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <ellipse
            cx="344"
            cy="246"
            rx="10"
            ry="6"
            transform="rotate(-30 344 246)"
            fill="#0E7C4D"
          />
          <ellipse
            cx="366"
            cy="244"
            rx="10"
            ry="6"
            transform="rotate(30 366 244)"
            fill="#0E7C4D"
          />
          <ellipse cx="355" cy="226" rx="7" ry="11" fill="#22C57E" />
        </motion.g>
      </svg>
    </motion.div>
  )
}
