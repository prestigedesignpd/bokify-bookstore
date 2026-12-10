import { AboutHeroSection } from '@/features/about/components/AboutHeroSection'
import { OurMissionSection } from '@/features/about/components/OurMissionSection'
import { OurPartnersSection } from '@/features/about/components/OurPartnersSection'
import { NewsletterBanner } from '@/features/newsletter/components/NewsletterBanner'

export function AboutPage() {
  return (
    <>
      <AboutHeroSection />
      <OurMissionSection />
      <OurPartnersSection />
      <NewsletterBanner />
    </>
  )
}
