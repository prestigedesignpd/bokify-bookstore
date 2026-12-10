import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CartItem } from '../types/cart.types'
import type { CouponDefinition } from '../utils/coupons'
import { resolveCoupon } from '../utils/coupons'

type AddCartInput = Omit<CartItem, 'quantity'>

type CartState = {
  items: CartItem[]
  couponCode: string | null
  isOpen: boolean
  openCart: () => void
  closeCart: () => void
  setCartOpen: (open: boolean) => void
  addItem: (item: AddCartInput, quantity?: number) => void
  removeItem: (bookId: string) => void
  updateQuantity: (bookId: string, quantity: number) => void
  applyCoupon: (
    rawCode: string,
    customCoupons?: CouponDefinition[],
  ) => { ok: boolean; message: string }
  removeCoupon: () => void
  clearCart: () => void
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      couponCode: null,
      isOpen: false,
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      setCartOpen: (open) => set({ isOpen: open }),
      addItem: (item, quantity = 1) =>
        set((state) => {
          const safeQty = Math.max(1, Math.floor(quantity))
          const existing = state.items.find(
            (entry) => entry.bookId === item.bookId,
          )
          if (existing) {
            return {
              items: state.items.map((entry) =>
                entry.bookId === item.bookId
                  ? { ...entry, quantity: entry.quantity + safeQty }
                  : entry,
              ),
            }
          }
          return {
            items: [...state.items, { ...item, quantity: safeQty }],
          }
        }),
      removeItem: (bookId) =>
        set((state) => ({
          items: state.items.filter((entry) => entry.bookId !== bookId),
        })),
      updateQuantity: (bookId, quantity) =>
        set((state) => {
          if (quantity <= 0) {
            return {
              items: state.items.filter((entry) => entry.bookId !== bookId),
            }
          }
          return {
            items: state.items.map((entry) =>
              entry.bookId === bookId ? { ...entry, quantity } : entry,
            ),
          }
        }),
      applyCoupon: (rawCode, customCoupons) => {
        const coupon = resolveCoupon(rawCode, customCoupons)
        if (!coupon) {
          return {
            ok: false,
            message: 'Invalid code. Try BOKIFY15, READ10, WELCOME20, or FREESHIP.',
          }
        }
        set({ couponCode: coupon.code })
        return {
          ok: true,
          message: `Applied ${coupon.code}: ${coupon.label}`,
        }
      },
      removeCoupon: () => set({ couponCode: null }),
      clearCart: () => set({ items: [], couponCode: null }),
    }),
    {
      name: 'bokify-cart-v1',
      partialize: (state) => ({
        items: state.items,
        couponCode: state.couponCode,
      }),
    },
  ),
)
