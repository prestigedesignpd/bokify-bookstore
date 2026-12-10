import { motion } from 'framer-motion'
import { ShieldCheck, Truck, Wallet } from 'lucide-react'
import { defaultViewport, EDITORIAL_EASE } from '@/lib/motion'

const VALUE_PROPS = [
  {
    icon: Wallet,
    title: '100% Money Back',
    description:
      '100% Money Back guarantees are typically offered by promise to refund the full purchase.',
  },
  {
    icon: Truck,
    title: 'Free Shipping',
    description:
      'Eligibility Free shipping may have certain eligibility criteria such as a minimum order.',
  },
  {
    icon: ShieldCheck,
    title: 'Payment Secure',
    description:
      'The Payment Card Industry Data Security Standard is a set of security standards protect.',
  },
] as const

export function ValuePropsStrip() {
  return (
    <section className="py-10 md:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3 lg:gap-6">
          {VALUE_PROPS.map(({ icon: Icon, title, description }, index) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={defaultViewport}
              transition={{
                duration: 0.45,
                delay: index * 0.09,
                ease: EDITORIAL_EASE,
              }}
              className="group relative overflow-hidden rounded-xl bg-surface-tinted p-6 text-center transition-colors duration-200 hover:bg-accent/55 sm:p-8 md:text-left"
            >
              <span
                aria-hidden="true"
                className="absolute top-0 right-0 left-0 h-[2px] origin-left scale-x-0 bg-primary transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
              />
              <Icon
                className="mx-auto size-11 text-foreground transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1 group-hover:text-primary md:mx-0"
                strokeWidth={1.35}
              />
              <h3 className="mt-4 font-heading text-lg font-semibold text-foreground sm:mt-5 sm:text-xl">
                {title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:mt-2.5">
                {description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
