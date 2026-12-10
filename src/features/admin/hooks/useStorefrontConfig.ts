import { useQuery } from '@tanstack/react-query'
import type { CouponDefinition } from '@/features/cart/utils/coupons'
import { AVAILABLE_COUPONS } from '@/features/cart/utils/coupons'
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase/client'
import { useAdminDataStore } from '../store/useAdminDataStore'
import type { HomepageContent, SiteSettings } from '../types/admin.types'

export type StorefrontConfig = {
  siteSettings: SiteSettings
  homepageContent: HomepageContent
  coupons: CouponDefinition[]
}

export const storefrontConfigQueryKey = ['storefront', 'config'] as const

async function fetchStorefrontConfig(): Promise<StorefrontConfig> {
  const local = useAdminDataStore.getState()
  const defaultCoupons = Object.values(AVAILABLE_COUPONS)

  if (!isSupabaseConfigured()) {
    return {
      siteSettings: local.siteSettings,
      homepageContent: local.homepageContent,
      coupons: defaultCoupons,
    }
  }

  const supabase = getSupabaseClient()
  const [settingsRes, homeRes, couponsRes] = await Promise.all([
    supabase.from('site_settings').select('*').eq('id', 1).maybeSingle(),
    supabase.from('homepage_content').select('*').eq('id', 1).maybeSingle(),
    supabase.from('coupons').select('*').eq('is_active', true),
  ])

  const coupons: CouponDefinition[] =
    couponsRes.data && couponsRes.data.length > 0
      ? couponsRes.data.map((row) => ({
          id: row.id,
          code: row.code,
          label: row.label,
          type: row.type as CouponDefinition['type'],
          value: row.value,
          is_active: row.is_active,
        }))
      : defaultCoupons

  return {
    siteSettings: settingsRes.data
      ? {
          store_name: settingsRes.data.store_name,
          support_email: settingsRes.data.support_email,
          support_phone: settingsRes.data.support_phone,
          store_address: settingsRes.data.store_address,
          free_shipping_threshold_cents:
            settingsRes.data.free_shipping_threshold_cents,
          standard_shipping_cents: settingsRes.data.standard_shipping_cents,
        }
      : local.siteSettings,
    homepageContent: homeRes.data
      ? {
          hero_badge: homeRes.data.hero_badge,
          hero_title: homeRes.data.hero_title,
          hero_cta_label: homeRes.data.hero_cta_label,
          promo_left_title: homeRes.data.promo_left_title,
          promo_right_title: homeRes.data.promo_right_title,
          newsletter_title: homeRes.data.newsletter_title,
          newsletter_subtitle: homeRes.data.newsletter_subtitle,
        }
      : local.homepageContent,
    coupons,
  }
}

export function useStorefrontConfig() {
  return useQuery({
    queryKey: storefrontConfigQueryKey,
    queryFn: fetchStorefrontConfig,
    staleTime: 1000 * 60 * 5,
  })
}
