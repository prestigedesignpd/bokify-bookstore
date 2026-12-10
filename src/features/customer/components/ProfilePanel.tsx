import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  BookOpen,
  Check,
  Heart,
  Loader2,
  Lock,
  Package,
  Upload,
} from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { cn } from 'cn'
import { routePaths } from '@/app/router/paths'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useAuthStore } from '@/features/auth/store/useAuthStore'
import { changeCustomerPassword, uploadUserAvatar } from '../api/customer.api'
import {
  useCustomerDashboard,
  useUpdateProfile,
} from '../hooks/useCustomerDashboard'
import {
  profileUpdateSchema,
  type ProfileUpdateValues,
} from '../types/customer.types'

const GENRE_OPTIONS = [
  'Fiction & Contemporary',
  'Fantasy',
  'Science Fiction',
  'Romance',
  'Nonfiction',
  'Mystery & Thriller',
]

export function ProfilePanel() {
  const user = useAuthStore((state) => state.user)
  const { data: dashboard } = useCustomerDashboard()
  const { mutate: updateProfile, isPending } = useUpdateProfile()

  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false)
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    formState: { errors },
  } = useForm<ProfileUpdateValues>({
    resolver: zodResolver(profileUpdateSchema),
    defaultValues: {
      display_name: user?.username ?? '',
      bio: '',
      favorite_genres: [],
      avatar_url: null,
      saved_address: '',
      saved_city: '',
      saved_postal_code: '',
      saved_country: 'United States',
    },
  })

  const selectedGenres = useWatch({
    control,
    name: 'favorite_genres',
  })
  const avatarUrl = useWatch({
    control,
    name: 'avatar_url',
  })

  useEffect(() => {
    if (dashboard?.profile) {
      reset({
        display_name: dashboard.profile.display_name,
        bio: dashboard.profile.bio,
        favorite_genres: dashboard.profile.favorite_genres,
        avatar_url: dashboard.profile.avatar_url ?? null,
        saved_address: dashboard.profile.saved_address ?? '',
        saved_city: dashboard.profile.saved_city ?? '',
        saved_postal_code: dashboard.profile.saved_postal_code ?? '',
        saved_country: dashboard.profile.saved_country ?? 'United States',
      })
    }
  }, [dashboard?.profile, reset])

  const ownedCount = (dashboard?.orders ?? [])
    .filter((order) => order.status !== 'cancelled')
    .reduce(
      (sum, order) =>
        sum + order.items.reduce((itemSum, item) => itemSum + item.quantity, 0),
      0,
    )

  const toggleGenre = (genre: string) => {
    const current = selectedGenres ?? []
    const next = current.includes(genre)
      ? current.filter((item) => item !== genre)
      : [...current, genre]
    setValue('favorite_genres', next, { shouldDirty: true })
  }

  const handleAvatarChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file || !user) return
    setIsUploadingAvatar(true)
    try {
      const url = await uploadUserAvatar(user, file)
      setValue('avatar_url', url, { shouldDirty: true })
      toast.success('Avatar ready — click Save Profile to apply')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setIsUploadingAvatar(false)
    }
  }

  const onSubmit = (values: ProfileUpdateValues) => {
    updateProfile(values, {
      onSuccess: () => {
        toast.success('Profile & shipping address saved')
      },
      onError: (err) => {
        toast.error(
          err instanceof Error ? err.message : 'Unable to update profile.',
        )
      },
    })
  }

  const handlePasswordSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (!user) return
    if (newPassword.length < 6) {
      toast.error('New password must be at least 6 characters.')
      return
    }
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match.')
      return
    }
    setIsUpdatingPassword(true)
    try {
      await changeCustomerPassword(user, newPassword)
      setNewPassword('')
      setConfirmPassword('')
      toast.success('Password updated successfully')
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Unable to change password.',
      )
    } finally {
      setIsUpdatingPassword(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold text-foreground sm:text-3xl">
          Personal Profile
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your reader identity, saved shipping address, and security.
        </p>
      </div>

      {/* Quick Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Link
          to={routePaths.accountLibrary}
          className="flex items-center gap-3.5 rounded-2xl border border-border/70 bg-card p-4 transition-colors hover:border-primary/40"
        >
          <span className="flex size-10 items-center justify-center rounded-xl bg-surface-tinted text-primary">
            <BookOpen className="size-5" />
          </span>
          <div>
            <p className="text-xl font-semibold text-foreground tabular-nums">
              {ownedCount}
            </p>
            <p className="text-xs text-muted-foreground">Books in Library</p>
          </div>
        </Link>

        <Link
          to={routePaths.accountOrders}
          className="flex items-center gap-3.5 rounded-2xl border border-border/70 bg-card p-4 transition-colors hover:border-primary/40"
        >
          <span className="flex size-10 items-center justify-center rounded-xl bg-surface-tinted text-primary">
            <Package className="size-5" />
          </span>
          <div>
            <p className="text-xl font-semibold text-foreground tabular-nums">
              {dashboard?.orders.length ?? 0}
            </p>
            <p className="text-xs text-muted-foreground">Total Orders</p>
          </div>
        </Link>

        <Link
          to={routePaths.accountSaved}
          className="flex items-center gap-3.5 rounded-2xl border border-border/70 bg-card p-4 transition-colors hover:border-primary/40"
        >
          <span className="flex size-10 items-center justify-center rounded-xl bg-surface-tinted text-primary">
            <Heart className="size-5" />
          </span>
          <div>
            <p className="text-xl font-semibold text-foreground tabular-nums">
              {dashboard?.savedBookIds.length ?? 0}
            </p>
            <p className="text-xs text-muted-foreground">Saved Books</p>
          </div>
        </Link>
      </div>

      {/* Profile & Saved Shipping Address Form */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-5 rounded-2xl border border-border/70 bg-card p-6"
      >
        <div className="flex flex-wrap items-center gap-4 border-b border-border/60 pb-5">
          <div className="size-16 shrink-0 overflow-hidden rounded-full border border-border bg-surface-tinted">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={user?.username ?? 'Avatar'}
                className="h-full w-full object-cover object-top"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-primary font-heading text-xl font-semibold text-primary-foreground">
                {(user?.username ?? 'R')[0]?.toUpperCase()}
              </div>
            )}
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border bg-surface-tinted px-4 py-2 text-xs font-medium text-foreground transition-colors hover:border-primary/40">
            <Upload className="size-3.5 text-primary" />
            <span>
              {isUploadingAvatar ? 'Uploading...' : 'Upload Profile Photo'}
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              className="hidden"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="profile-display-name"
              className="mb-1.5 block text-xs font-semibold text-foreground"
            >
              Display Name
            </label>
            <Input
              id="profile-display-name"
              {...register('display_name')}
              className="h-10 rounded-xl border-border/70 bg-surface-tinted/50"
            />
            {errors.display_name ? (
              <p className="mt-1 text-xs text-destructive">
                {errors.display_name.message}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="profile-email"
              className="mb-1.5 block text-xs font-semibold text-foreground"
            >
              Email Address
            </label>
            <Input
              id="profile-email"
              value={user?.email ?? ''}
              disabled
              className="h-10 rounded-xl border-border/70 bg-muted/50 text-muted-foreground"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="profile-bio"
            className="mb-1.5 block text-xs font-semibold text-foreground"
          >
            Reader Bio
          </label>
          <Textarea
            id="profile-bio"
            rows={3}
            placeholder="Share what you love to read..."
            {...register('bio')}
            className="rounded-xl border-border/70 bg-surface-tinted/50"
          />
          {errors.bio ? (
            <p className="mt-1 text-xs text-destructive">{errors.bio.message}</p>
          ) : null}
        </div>

        {/* Saved Shipping Address */}
        <div className="space-y-3 border-t border-border/60 pt-4">
          <h2 className="font-heading text-base font-semibold text-foreground">
            Saved Shipping Address
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="profile-address"
                className="mb-1 block text-xs font-semibold text-foreground"
              >
                Street Address
              </label>
              <Input
                id="profile-address"
                placeholder="4965 Graystone Lakes"
                {...register('saved_address')}
                className="h-10 rounded-xl border-border/70 bg-surface-tinted/50"
              />
            </div>
            <div>
              <label
                htmlFor="profile-city"
                className="mb-1 block text-xs font-semibold text-foreground"
              >
                City
              </label>
              <Input
                id="profile-city"
                placeholder="New York"
                {...register('saved_city')}
                className="h-10 rounded-xl border-border/70 bg-surface-tinted/50"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="profile-postal"
                  className="mb-1 block text-xs font-semibold text-foreground"
                >
                  Postal Code
                </label>
                <Input
                  id="profile-postal"
                  placeholder="10001"
                  {...register('saved_postal_code')}
                  className="h-10 rounded-xl border-border/70 bg-surface-tinted/50"
                />
              </div>
              <div>
                <label
                  htmlFor="profile-country"
                  className="mb-1 block text-xs font-semibold text-foreground"
                >
                  Country
                </label>
                <Input
                  id="profile-country"
                  {...register('saved_country')}
                  className="h-10 rounded-xl border-border/70 bg-surface-tinted/50"
                />
              </div>
            </div>
          </div>
        </div>

        <div>
          <span className="mb-2 block text-xs font-semibold text-foreground">
            Favorite Genres
          </span>
          <div className="flex flex-wrap gap-2">
            {GENRE_OPTIONS.map((genre) => {
              const active = (selectedGenres ?? []).includes(genre)
              return (
                <button
                  key={genre}
                  type="button"
                  onClick={() => toggleGenre(genre)}
                  className={cn(
                    'inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors',
                    active
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-surface-tinted text-foreground/80 hover:border-primary/40',
                  )}
                >
                  {active ? <Check className="size-3" /> : null}
                  {genre}
                </button>
              )
            })}
          </div>
        </div>

        <div className="flex justify-end border-t border-border/60 pt-4">
          <Button
            type="submit"
            disabled={isPending}
            className="h-10 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-brand-emerald-hover"
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" />
                Saving...
              </>
            ) : (
              'Save Profile'
            )}
          </Button>
        </div>
      </form>

      {/* Change Password Card */}
      <form
        onSubmit={handlePasswordSubmit}
        className="space-y-4 rounded-2xl border border-border/70 bg-card p-6"
      >
        <div className="flex items-center gap-2">
          <Lock className="size-4 text-primary" />
          <h2 className="font-heading text-base font-semibold text-foreground">
            Change Password
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="new-password"
              className="mb-1 block text-xs font-semibold text-foreground"
            >
              New Password
            </label>
            <Input
              id="new-password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="h-10 rounded-xl border-border/70 bg-surface-tinted/50"
            />
          </div>
          <div>
            <label
              htmlFor="confirm-new-password"
              className="mb-1 block text-xs font-semibold text-foreground"
            >
              Confirm New Password
            </label>
            <Input
              id="confirm-new-password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password"
              className="h-10 rounded-xl border-border/70 bg-surface-tinted/50"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <Button
            type="submit"
            variant="outline"
            disabled={isUpdatingPassword}
            className="h-9.5 rounded-full px-5 text-xs font-medium"
          >
            {isUpdatingPassword ? 'Updating...' : 'Update Password'}
          </Button>
        </div>
      </form>
    </div>
  )
}
