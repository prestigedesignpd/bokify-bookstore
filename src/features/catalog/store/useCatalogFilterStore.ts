import { create } from 'zustand'

type CatalogFilterState = {
  searchQuery: string
  categorySlug: string | null
  authorSlug: string | null
  discountedOnly: boolean
  setSearchQuery: (query: string) => void
  setCategorySlug: (slug: string | null) => void
  setAuthorSlug: (slug: string | null) => void
  setDiscountedOnly: (discountedOnly: boolean) => void
  clearFilters: () => void
}

export const useCatalogFilterStore = create<CatalogFilterState>((set) => ({
  searchQuery: '',
  categorySlug: null,
  authorSlug: null,
  discountedOnly: false,
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setCategorySlug: (categorySlug) =>
    set({ categorySlug, authorSlug: null, discountedOnly: false }),
  setAuthorSlug: (authorSlug) =>
    set({ authorSlug, categorySlug: null, discountedOnly: false }),
  setDiscountedOnly: (discountedOnly) =>
    set({ discountedOnly, categorySlug: null, authorSlug: null }),
  clearFilters: () =>
    set({
      searchQuery: '',
      categorySlug: null,
      authorSlug: null,
      discountedOnly: false,
    }),
}))
