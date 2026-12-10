import { zodResolver } from '@hookform/resolvers/zod'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, CheckCircle2, Loader2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import newsletterBooksImg from '@/assets/Newsletter-Bannerr.png'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { defaultViewport, EDITORIAL_EASE, tactileSpring } from '@/lib/motion'
import { useNewsletterSignup } from '../hooks/useNewsletterSignup'
import {
  newsletterSignupSchema,
  type NewsletterSignupValues,
} from '../schemas/newsletter.schema'

export function NewsletterBanner() {
  const { mutate, isPending, isSuccess, data, error, reset } =
    useNewsletterSignup()

  const {
    register,
    handleSubmit,
    reset: resetForm,
    formState: { errors },
  } = useForm<NewsletterSignupValues>({
    resolver: zodResolver(newsletterSignupSchema),
    defaultValues: { email: '' },
  })

  const onSubmit = (values: NewsletterSignupValues) => {
    mutate(values.email, {
      onSuccess: (result) => {
        if (result.status === 'already_subscribed') {
          toast.info('This email is already subscribed to Bokify updates.')
        } else if (result.status === 'preview_saved') {
          toast.success('Welcome to the Bokify reading community!')
          resetForm()
        } else {
          toast.success('Welcome to the Bokify reading community!')
          resetForm()
        }
      },
      onError: (err) => {
        toast.error(err instanceof Error ? err.message : 'Subscription failed.')
      },
    })
  }

  return (
    <section id="newsletter" className="py-10 md:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={defaultViewport}
          transition={{ duration: 0.55, ease: EDITORIAL_EASE }}
          className="overflow-hidden rounded-xl border border-border bg-card"
        >
          <div className="grid grid-cols-1 items-center gap-6 px-5 py-8 sm:gap-8 sm:px-10 md:grid-cols-12 md:py-10 lg:px-14">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={defaultViewport}
              transition={{ duration: 0.55, delay: 0.1, ease: EDITORIAL_EASE }}
              className="flex justify-center md:col-span-5"
            >
              <img
                src={newsletterBooksImg}
                alt="The Black Universe and companion sci-fi book editions"
                className="max-h-44 w-auto object-contain drop-shadow-md transition-transform duration-300 hover:scale-[1.03] sm:max-h-60"
              />
            </motion.div>

            <div className="text-center md:col-span-7 md:pl-4 md:text-left">
              <h2 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl lg:text-[2.25rem]">
                Join the community
              </h2>
              <p className="mt-2 text-sm text-muted-foreground sm:text-[0.9375rem]">
                For newest books updates
              </p>

              <form
                onSubmit={handleSubmit(onSubmit)}
                className="mx-auto mt-6 max-w-md md:mx-0"
                noValidate
              >
                <div className="group relative flex items-center border-b border-border pb-1.5">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-0 -bottom-px left-0 h-[2px] origin-center scale-x-0 bg-primary transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-focus-within:scale-x-100"
                  />
                  <Input
                    type="email"
                    placeholder="Enter your email"
                    aria-label="Email address"
                    aria-invalid={Boolean(errors.email)}
                    className="h-10 border-0 bg-transparent px-0 text-sm shadow-none focus-visible:ring-0 sm:text-[0.9375rem]"
                    {...register('email', {
                      onChange: () => {
                        if (isSuccess || error) reset()
                      },
                    })}
                  />
                  <Button
                    type="submit"
                    disabled={isPending}
                    aria-label="Subscribe to newsletter"
                    className="group/btn ml-2 h-9 shrink-0 rounded-full bg-primary px-4 text-xs font-medium text-primary-foreground transition-all hover:bg-brand-emerald-hover active:scale-97 sm:text-sm"
                  >
                    {isPending ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <>
                        <span>Subscribe</span>
                        <ArrowRight className="ml-1.5 size-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5" />
                      </>
                    )}
                  </Button>
                </div>

                <AnimatePresence mode="wait">
                  {errors.email ? (
                    <motion.p
                      key="newsletter-validation-err"
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="mt-2 text-xs font-medium text-destructive"
                    >
                      {errors.email.message}
                    </motion.p>
                  ) : null}

                  {error ? (
                    <motion.p
                      key="newsletter-api-err"
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="mt-2 text-xs font-medium text-destructive"
                    >
                      {error instanceof Error
                        ? error.message
                        : 'Could not complete signup.'}
                    </motion.p>
                  ) : null}

                  {isSuccess && data ? (
                    <motion.p
                      key="newsletter-success"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={tactileSpring}
                      className="mt-2.5 flex items-center justify-center gap-1.5 text-xs font-medium text-primary md:justify-start"
                    >
                      <CheckCircle2 className="size-4 shrink-0" />
                      {data.status === 'already_subscribed'
                        ? `${data.email} is already subscribed to Bokify updates.`
                        : `Subscribed ${data.email} for newest book updates.`}
                    </motion.p>
                  ) : null}
                </AnimatePresence>
              </form>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
