import { motion } from 'framer-motion'
import { EDITORIAL_EASE } from '@/lib/motion'

type EditorialIllustrationProps = {
  variant: 'library' | 'orders' | 'saved' | 'notifications' | 'checkout'
  className?: string
}

export function EditorialIllustration({
  variant,
  className = 'mx-auto w-full max-w-[180px]',
}: EditorialIllustrationProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
      className={className}
    >
      <svg
        viewBox="0 0 240 190"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-auto w-full"
        aria-hidden="true"
      >
        {/* Soft Sage Organic Backdrop */}
        <path
          d="M28 118C22 72 56 32 108 26C160 20 212 52 218 100C224 148 184 168 122 168C60 168 34 164 28 118Z"
          fill="#EDF4F0"
        />

        {/* Desk Baseline */}
        <motion.line
          x1="28"
          y1="168"
          x2="212"
          y2="168"
          stroke="#0D1110"
          strokeWidth="2.5"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.55, ease: EDITORIAL_EASE }}
        />

        {variant === 'library' ? (
          <motion.g
            animate={{ y: [-2, 2, -2] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            {/* Three stacked editorial books */}
            <rect
              x="56"
              y="130"
              width="128"
              height="24"
              rx="4"
              fill="#FFFFFF"
              stroke="#0D1110"
              strokeWidth="2.2"
            />
            <rect
              x="66"
              y="102"
              width="108"
              height="24"
              rx="4"
              fill="#0E7C4D"
              stroke="#0D1110"
              strokeWidth="2.2"
            />
            <rect
              x="76"
              y="74"
              width="88"
              height="24"
              rx="4"
              fill="#FFFFFF"
              stroke="#0D1110"
              strokeWidth="2.2"
            />
            <path d="M138 74H148V94L143 90L138 94V74Z" fill="#D99B26" />
          </motion.g>
        ) : null}

        {variant === 'orders' || variant === 'checkout' ? (
          <motion.g
            animate={{ y: [-2, 2, -2] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            {/* Minimalist Book Parcel */}
            <rect
              x="66"
              y="68"
              width="108"
              height="86"
              rx="10"
              fill="#FFFFFF"
              stroke="#0D1110"
              strokeWidth="2.2"
            />
            <path
              d="M66 94H174"
              stroke="#0D1110"
              strokeWidth="2.2"
            />
            <rect
              x="108"
              y="68"
              width="24"
              height="42"
              fill="#EDF4F0"
              stroke="#0D1110"
              strokeWidth="2"
            />
            <circle cx="170" cy="64" r="18" fill="#0E7C4D" />
            <path
              d="M162 64L167 69L178 58"
              stroke="#FFFFFF"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </motion.g>
        ) : null}

        {variant === 'saved' ? (
          <motion.g
            animate={{ y: [-2, 2, -2] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            {/* Open Book + Emerald Bookmark Heart */}
            <path
              d="M52 72C52 64 58 58 66 58H116V146H66C58 146 52 140 52 132V72Z"
              fill="#FFFFFF"
              stroke="#0D1110"
              strokeWidth="2.2"
            />
            <path
              d="M188 72C188 64 182 58 174 58H124V146H174C182 146 188 140 188 132V72Z"
              fill="#FFFFFF"
              stroke="#0D1110"
              strokeWidth="2.2"
            />
            <path
              d="M120 74C115 64 100 64 100 77C100 88 120 100 120 100C120 100 140 88 140 77C140 64 125 64 120 74Z"
              fill="#0E7C4D"
            />
          </motion.g>
        ) : null}

        {variant === 'notifications' ? (
          <motion.g
            animate={{ y: [-2, 2, -2] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            {/* Editorial Dispatch Envelope + Bell Seal */}
            <rect
              x="54"
              y="72"
              width="132"
              height="82"
              rx="12"
              fill="#FFFFFF"
              stroke="#0D1110"
              strokeWidth="2.2"
            />
            <path
              d="M56 78L120 118L184 78"
              stroke="#0D1110"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="178" cy="68" r="16" fill="#D99B26" />
            <circle cx="178" cy="68" r="5" fill="#FFFFFF" />
          </motion.g>
        ) : null}
      </svg>
    </motion.div>
  )
}
