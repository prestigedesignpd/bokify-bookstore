import { useState } from 'react'
import { motion } from 'framer-motion'
import { ExternalLink, Mail, MapPin, Phone } from 'lucide-react'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { defaultViewport, EDITORIAL_EASE, tactileSpring } from '@/lib/motion'

type OfficeLocation = {
  id: string
  name: string
  address: string
  email: string
  phone: string
  lat: number
  lng: number
  mapQuery: string
}

const OFFICE_LOCATIONS: OfficeLocation[] = [
  {
    id: 'rock-hill',
    name: 'Rock Hill Village',
    address: '4965 Graystone Lakes, Milledgeville, NY',
    email: 'info@bokifybooks.com',
    phone: '+00 123 456 789',
    lat: 40.7484,
    lng: -73.9857,
    mapQuery: '40.7484,-73.9857',
  },
  {
    id: 'grithkly-central',
    name: 'Grithkly Central',
    address: 'G-2 Timberlake Rd, Lynchburg 99/25',
    email: 'central@bokifybooks.com',
    phone: '+00 123 456 790',
    lat: 40.7128,
    lng: -74.006,
    mapQuery: '40.7128,-74.0060',
  },
  {
    id: 'bokify-midtown',
    name: 'Bokify Midtown',
    address: '22 Retsluv Town, Brooklyn Heights, NY',
    email: 'brooklyn@bokifybooks.com',
    phone: '+00 123 456 791',
    lat: 40.696,
    lng: -73.9933,
    mapQuery: '40.6960,-73.9933',
  },
]

export function LocationsAndMap() {
  const [activeOfficeId, setActiveOfficeId] = useState<string>(
    OFFICE_LOCATIONS[0].id,
  )

  const activeOffice =
    OFFICE_LOCATIONS.find((office) => office.id === activeOfficeId) ??
    OFFICE_LOCATIONS[0]

  const googleMapsEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(activeOffice.mapQuery)}&z=15&output=embed`
  const googleMapsExternalUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(activeOffice.mapQuery)}`

  const handleViewLocation = (id: string) => {
    setActiveOfficeId(id)
    document
      .querySelector('#office-map')
      ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  return (
    <section className="pt-8 pb-10 sm:pt-14 sm:pb-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="inline-block border-b-2 border-primary pb-0.5 text-xs font-semibold tracking-wider text-primary uppercase">
            Shop locations
          </span>
          <h1 className="mt-4 font-heading text-[1.875rem] leading-[1.12] font-semibold tracking-[-0.025em] text-foreground sm:text-[2.625rem] lg:text-5xl">
            Come and visit our offices around the world
          </h1>
        </motion.div>

        {/* Horizontal snap slider on mobile, 3-column grid on md+ */}
        <div className="no-scrollbar -mx-4 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 py-2 sm:-mx-6 sm:px-6 md:mx-0 md:mt-10 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0 md:py-0">
          {OFFICE_LOCATIONS.map((office, index) => {
            const isActive = office.id === activeOffice.id
            return (
              <motion.article
                key={office.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={defaultViewport}
                transition={{
                  duration: 0.45,
                  delay: index * 0.08,
                  ease: EDITORIAL_EASE,
                }}
                className={cn(
                  'relative flex w-[276px] shrink-0 snap-start flex-col justify-between rounded-xl bg-surface-tinted p-5 transition-colors duration-200 sm:w-[300px] sm:p-6 md:w-auto md:p-7',
                  'ring-1 ring-black/5 hover:ring-primary/40',
                )}
              >
                {isActive ? (
                  <motion.span
                    layoutId="active-office-ring"
                    transition={tactileSpring}
                    className="pointer-events-none absolute inset-0 rounded-xl ring-2 ring-primary ring-offset-2 ring-offset-background"
                  />
                ) : null}

                <div>
                  <h2 className="font-heading text-lg font-semibold text-foreground sm:text-xl">
                    {office.name}
                  </h2>
                  <ul className="mt-3.5 space-y-2.5 text-xs text-muted-foreground sm:mt-4 sm:text-sm">
                    <li className="flex items-start gap-2">
                      <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                      <span>{office.address}</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Mail className="size-4 shrink-0 text-primary" />
                      <span>{office.email}</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Phone className="size-4 shrink-0 text-primary" />
                      <span>{office.phone}</span>
                    </li>
                  </ul>
                </div>

                <div className="mt-5 sm:mt-6">
                  <Button
                    type="button"
                    variant={isActive ? 'default' : 'outline'}
                    onClick={() => handleViewLocation(office.id)}
                    className={cn(
                      'h-9 w-full rounded-md px-4 text-xs font-medium sm:w-auto sm:text-sm',
                      isActive
                        ? 'bg-primary text-primary-foreground hover:bg-brand-emerald-hover'
                        : 'border-border bg-white text-foreground hover:border-primary/40 hover:text-primary',
                    )}
                  >
                    {isActive ? 'Viewing on map' : 'View location'}
                  </Button>
                </div>
              </motion.article>
            )
          })}
        </div>

        {/* Google Maps Container */}
        <motion.div
          id="office-map"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={defaultViewport}
          transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
          className="relative mt-8 overflow-hidden rounded-2xl border border-border bg-surface-tinted shadow-sm md:mt-10"
        >
          <div className="flex flex-col items-start justify-between gap-2.5 border-b border-border bg-card px-4 py-3.5 sm:flex-row sm:items-center sm:px-5">
            <div className="flex items-start gap-2 text-xs font-medium sm:items-center sm:text-sm">
              <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary sm:mt-0" />
              <div>
                <span className="font-semibold text-foreground">
                  {activeOffice.name}
                </span>
                <span className="block text-muted-foreground sm:ml-1.5 sm:inline">
                  — {activeOffice.address}
                </span>
              </div>
            </div>
            <a
              href={googleMapsExternalUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-accent px-3 py-1.5 text-xs font-medium text-accent-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
            >
              <span>Open in Google Maps</span>
              <ExternalLink className="size-3" />
            </a>
          </div>

          <iframe
            key={activeOffice.id}
            title={`Google Map showing ${activeOffice.name}`}
            src={googleMapsEmbedUrl}
            className="h-64 w-full border-0 sm:h-96"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </motion.div>
      </div>
    </section>
  )
}
