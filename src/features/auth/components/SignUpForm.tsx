import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Eye, EyeOff, Loader2 } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { cn } from 'cn'
import { routePaths } from '@/app/router/paths'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { EDITORIAL_EASE, tactileSpring } from '@/lib/motion'
import { useSignUp } from '../hooks/useAuthMutations'
import { signUpSchema, type SignUpValues } from '../schemas/auth.schema'
import { AuthIllustration } from './AuthIllustration'

function getPasswordStrength(password: string): {
  score: number
  label: string
} {
  if (!password) return { score: 0, label: '' }
  let score = 1
  if (password.length >= 8) score += 1
  if (/[A-Z]/.test(password) && /[0-9]/.test(password)) score += 1
  if (/[^A-Za-z0-9]/.test(password) && password.length >= 10) score += 1
  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong']
  return { score, label: labels[score] ?? 'Strong' }
}

export function SignUpForm() {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const navigate = useNavigate()
  const { mutate: signUp, isPending } = useSignUp()

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
      agreeTerms: false,
    },
  })

  const watchedUsername = useWatch({ control, name: 'username' }) ?? ''
  const watchedEmail = useWatch({ control, name: 'email' }) ?? ''
  const watchedPassword = useWatch({ control, name: 'password' }) ?? ''
  const watchedConfirm = useWatch({ control, name: 'confirmPassword' }) ?? ''
  const watchedTerms = useWatch({ control, name: 'agreeTerms' }) ?? false

  const filledCount =
    (watchedUsername.trim().length >= 2 ? 1 : 0) +
    (watchedEmail.trim().length > 3 ? 1 : 0) +
    (watchedPassword.length >= 8 ? 1 : 0) +
    (watchedConfirm.length >= 8 && watchedConfirm === watchedPassword ? 1 : 0)

  const isReady = filledCount === 4 && Boolean(watchedTerms)
  const strength = getPasswordStrength(watchedPassword)
  const passwordsMatch =
    watchedConfirm.length > 0 && watchedConfirm === watchedPassword

  const onSubmit = (values: SignUpValues) => {
    signUp(values, {
      onSuccess: (result) => {
        if (result.requiresEmailConfirmation) {
          toast.success(
            'Account created! Please check your email to verify your address.',
          )
          navigate(routePaths.signIn)
          return
        }
        toast.success(
          result.user.isPreview
            ? `Welcome, ${result.user.username}! (Preview account active)`
            : `Welcome to Bokify, ${result.user.username}!`,
        )
        navigate(routePaths.home)
      },
      onError: (err) => {
        toast.error(
          err instanceof Error ? err.message : 'Unable to register account.',
        )
      },
    })
  }

  return (
    <section className="pt-6 pb-14 sm:pt-8 sm:pb-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex items-center gap-2 text-xs text-muted-foreground sm:mb-8 sm:text-sm"
        >
          <Link to={routePaths.home} className="transition-colors hover:text-primary">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-medium text-foreground">Sign Up</span>
        </nav>

        <div className="grid grid-cols-1 items-center gap-8 sm:gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="order-2 lg:order-1 lg:col-span-6">
            <AuthIllustration
              filledCount={filledCount}
              totalCount={4}
              isReady={isReady}
            />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
            className="order-1 mx-auto w-full max-w-md lg:order-2 lg:col-span-6"
          >
            <div className="text-center">
              <h1 className="font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                Sign Up
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                Sign Up for a New Account
              </p>
            </div>

            <form
              onSubmit={handleSubmit(onSubmit)}
              className="mt-7 space-y-4 sm:mt-8"
              noValidate
            >
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.05, ease: EDITORIAL_EASE }}
              >
                <div className="group relative">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-2 bottom-2 left-0 w-[3px] origin-center scale-y-0 rounded-full bg-primary transition-transform duration-200 group-focus-within:scale-y-100"
                  />
                  <Input
                    placeholder="Username"
                    aria-label="Username"
                    autoComplete="username"
                    aria-invalid={Boolean(errors.username)}
                    className="h-11 rounded-lg border-transparent bg-surface-tinted px-4 text-sm transition-colors focus-visible:border-primary/40 focus-visible:bg-card"
                    {...register('username')}
                  />
                </div>
                <AnimatePresence>
                  {errors.username ? (
                    <motion.p
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="mt-1.5 text-xs font-medium text-destructive"
                    >
                      {errors.username.message}
                    </motion.p>
                  ) : null}
                </AnimatePresence>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.1, ease: EDITORIAL_EASE }}
              >
                <div className="group relative">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-2 bottom-2 left-0 w-[3px] origin-center scale-y-0 rounded-full bg-primary transition-transform duration-200 group-focus-within:scale-y-100"
                  />
                  <Input
                    type="email"
                    placeholder="Email"
                    aria-label="Email"
                    autoComplete="email"
                    aria-invalid={Boolean(errors.email)}
                    className="h-11 rounded-lg border-transparent bg-surface-tinted px-4 text-sm transition-colors focus-visible:border-primary/40 focus-visible:bg-card"
                    {...register('email')}
                  />
                </div>
                <AnimatePresence>
                  {errors.email ? (
                    <motion.p
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="mt-1.5 text-xs font-medium text-destructive"
                    >
                      {errors.email.message}
                    </motion.p>
                  ) : null}
                </AnimatePresence>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.15, ease: EDITORIAL_EASE }}
              >
                <div className="group relative">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-2 bottom-2 left-0 w-[3px] origin-center scale-y-0 rounded-full bg-primary transition-transform duration-200 group-focus-within:scale-y-100"
                  />
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Password"
                    aria-label="Password"
                    autoComplete="new-password"
                    aria-invalid={Boolean(errors.password)}
                    className="h-11 rounded-lg border-transparent bg-surface-tinted pr-10 pl-4 text-sm transition-colors focus-visible:border-primary/40 focus-visible:bg-card"
                    {...register('password')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? (
                      <EyeOff className="size-4" />
                    ) : (
                      <Eye className="size-4" />
                    )}
                  </button>
                </div>

                {/* Live Password Strength Meter */}
                {watchedPassword.length > 0 ? (
                  <div className="mt-2 flex items-center gap-2">
                    <div className="grid flex-1 grid-cols-4 gap-1">
                      {[1, 2, 3, 4].map((level) => (
                        <span
                          key={level}
                          className={cn(
                            'h-1 rounded-full transition-colors duration-300',
                            strength.score >= level
                              ? strength.score >= 3
                                ? 'bg-primary'
                                : 'bg-star'
                              : 'bg-border',
                          )}
                        />
                      ))}
                    </div>
                    <span className="text-[11px] font-medium text-muted-foreground">
                      {strength.label}
                    </span>
                  </div>
                ) : null}

                <AnimatePresence>
                  {errors.password ? (
                    <motion.p
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="mt-1.5 text-xs font-medium text-destructive"
                    >
                      {errors.password.message}
                    </motion.p>
                  ) : null}
                </AnimatePresence>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.2, ease: EDITORIAL_EASE }}
              >
                <div className="group relative">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-2 bottom-2 left-0 w-[3px] origin-center scale-y-0 rounded-full bg-primary transition-transform duration-200 group-focus-within:scale-y-100"
                  />
                  <Input
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder="Confirm Password"
                    aria-label="Confirm Password"
                    autoComplete="new-password"
                    aria-invalid={Boolean(errors.confirmPassword)}
                    className="h-11 rounded-lg border-transparent bg-surface-tinted pr-16 pl-4 text-sm transition-colors focus-visible:border-primary/40 focus-visible:bg-card"
                    {...register('confirmPassword')}
                  />
                  <div className="absolute top-1/2 right-3 flex -translate-y-1/2 items-center gap-2">
                    {passwordsMatch ? (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={tactileSpring}
                        className="flex size-4 items-center justify-center rounded-full bg-primary text-white"
                      >
                        <Check className="size-2.5" />
                      </motion.span>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-label={
                        showConfirmPassword
                          ? 'Hide confirm password'
                          : 'Show confirm password'
                      }
                      className="cursor-pointer text-muted-foreground hover:text-foreground"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="size-4" />
                      ) : (
                        <Eye className="size-4" />
                      )}
                    </button>
                  </div>
                </div>
                <AnimatePresence>
                  {errors.confirmPassword ? (
                    <motion.p
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="mt-1.5 text-xs font-medium text-destructive"
                    >
                      {errors.confirmPassword.message}
                    </motion.p>
                  ) : null}
                </AnimatePresence>
              </motion.div>

              <div>
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-muted-foreground sm:text-sm">
                  <input
                    type="checkbox"
                    className="size-4 rounded border-border accent-primary"
                    {...register('agreeTerms')}
                  />
                  <span>I agree with the Terms &amp; Privacy Policy</span>
                </label>
                <AnimatePresence>
                  {errors.agreeTerms ? (
                    <motion.p
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="mt-1.5 text-xs font-medium text-destructive"
                    >
                      {errors.agreeTerms.message}
                    </motion.p>
                  ) : null}
                </AnimatePresence>
              </div>

              <p className="text-xs text-muted-foreground sm:text-sm">
                Already have an account?{' '}
                <Link
                  to={routePaths.signIn}
                  className="font-medium text-foreground underline underline-offset-4 transition-colors hover:text-primary"
                >
                  Login
                </Link>
              </p>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.24, ease: EDITORIAL_EASE }}
              >
                <Button
                  type="submit"
                  disabled={isPending}
                  className="mt-2 h-11 w-full rounded-lg bg-primary text-sm font-medium text-primary-foreground transition-all hover:bg-brand-emerald-hover active:scale-99"
                >
                  {isPending ? (
                    <>
                      <Loader2 className="mr-2 size-4 animate-spin" />
                      Creating account...
                    </>
                  ) : (
                    'Register'
                  )}
                </Button>
              </motion.div>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
