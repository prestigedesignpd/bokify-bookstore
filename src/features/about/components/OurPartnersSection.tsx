import { motion } from 'framer-motion'
import { SectionHeader } from '@/components/shared/SectionHeader'
import { defaultViewport, EDITORIAL_EASE } from '@/lib/motion'

const PARTNERS = [
  { name: 'Cirfire', mark: 'C' },
  { name: 'Sermai', mark: 'S' },
  { name: 'Ovalism', mark: 'O' },
  { name: 'Orbital', mark: 'R' },
  { name: 'Northleaf', mark: 'N' },
] as const

export function OurPartnersSection() {
  return (
    <section className="py-10 md:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeader title="Our partners" />

        <div className="mt-9 grid grid-cols-2 items-center justify-items-center gap-4 sm:mt-10 sm:grid-cols-3 md:grid-cols-5 md:gap-6">
          {PARTNERS.map((partner, index) => (
            <motion.div
              key={partner.name}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={defaultViewport}
              transition={{
                duration: 0.4,
                delay: index * 0.06,
                ease: EDITORIAL_EASE,
              }}
              whileHover={{ y: -2, scale: 1.04 }}
              className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-transparent px-4 py-3 text-muted-foreground/80 transition-colors hover:border-border/70 hover:bg-surface-tinted/60 hover:text-foreground"
            >
              <span className="flex size-7 items-center justify-center rounded-full border border-current text-xs font-bold">
                {partner.mark}
              </span>
              <span className="font-heading text-base font-semibold tracking-tight sm:text-lg">
                {partner.name}
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
