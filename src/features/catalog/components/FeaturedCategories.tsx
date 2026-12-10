import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { cn } from 'cn'
import { SectionHeader } from '@/components/shared/SectionHeader'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { defaultViewport, EDITORIAL_EASE, tactileSpring } from '@/lib/motion'
import { useCatalogFilterStore } from '../store/useCatalogFilterStore'
import type { Category } from '../types/catalog.types'

type FeaturedCategoriesProps = {
  categories: Category[]
  isLoading: boolean
  onSelectCategory: (slug: string | null) => void
}

export function FeaturedCategories({
  categories,
  isLoading,
  onSelectCategory,
}: FeaturedCategoriesProps) {
  const activeCategorySlug = useCatalogFilterStore(
    (state) => state.categorySlug,
  )

  return (
    <section id="categories" className="py-12 md:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          title="Featured Categories"
          action={
            <Button
              onClick={() => onSelectCategory(null)}
              className="h-9.5 rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground transition-transform hover:bg-brand-emerald-hover active:scale-97"
            >
              All Categories
              <ArrowRight className="ml-1 size-4" />
            </Button>
          }
        />

        {isLoading ? (
          <div className="no-scrollbar -mx-4 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 py-1 sm:-mx-6 sm:px-6 lg:mx-0 lg:mt-10 lg:grid lg:grid-cols-5 lg:gap-6 lg:overflow-visible lg:px-0 lg:py-0">
            {Array.from({ length: 5 }, (_, index) => (
              <div
                key={index}
                className="flex w-[156px] shrink-0 snap-start flex-col items-center rounded-xl bg-secondary/50 p-5 sm:w-[184px] lg:w-auto lg:p-6"
              >
                <Skeleton className="aspect-[2/3] w-22 rounded-sm sm:w-24" />
                <Skeleton className="mt-4 h-4 w-24" />
              </div>
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="mt-8 rounded-xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
            No featured categories found yet.
          </div>
        ) : (
          <div className="no-scrollbar -mx-4 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 py-3 sm:-mx-6 sm:px-6 lg:mx-0 lg:mt-10 lg:grid lg:grid-cols-5 lg:gap-6 lg:overflow-visible lg:px-0 lg:py-1">
            {categories.map((category, index) => {
              const isSelected = activeCategorySlug === category.slug
              return (
                <motion.button
                  key={category.id}
                  type="button"
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={defaultViewport}
                  transition={{
                    duration: 0.45,
                    delay: index * 0.06,
                    ease: EDITORIAL_EASE,
                  }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() =>
                    onSelectCategory(isSelected ? null : category.slug)
                  }
                  style={{ backgroundColor: category.tint_color }}
                  className={cn(
                    'group relative flex w-[156px] shrink-0 snap-start cursor-pointer flex-col items-center rounded-xl px-4 py-6 text-center transition-shadow duration-200 hover:shadow-md sm:w-[184px] sm:px-5 sm:py-7 lg:w-auto',
                    'ring-1 ring-black/5 hover:ring-primary/40',
                  )}
                >
                  {isSelected ? (
                    <motion.span
                      layoutId="active-category-ring"
                      transition={tactileSpring}
                      className="pointer-events-none absolute inset-0 rounded-xl ring-2 ring-primary ring-offset-2 ring-offset-background"
                    />
                  ) : null}

                  <div className="relative flex aspect-[2/3] w-22 items-center justify-center transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-2.5 group-hover:-rotate-3 group-hover:scale-[1.06] sm:w-25">
                    {category.cover_image_url ? (
                      <img
                        src={category.cover_image_url}
                        alt={category.name}
                        className="h-full w-full rounded-sm object-contain drop-shadow-[0_14px_24px_rgba(13,17,16,0.28)]"
                        loading="lazy"
                      />
                    ) : (
                      <span className="px-2 font-heading text-xs font-medium text-muted-foreground">
                        {category.name}
                      </span>
                    )}
                  </div>
                  <span className="mt-4 font-heading text-sm font-semibold text-foreground sm:mt-5 sm:text-base">
                    {category.name}
                  </span>
                </motion.button>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
