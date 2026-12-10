import { cn } from 'cn'
import logoImg from '@/assets/logo.png'

type BrandLogoProps = {
  inverted?: boolean
  className?: string
}

export function BrandLogo({ inverted = false, className }: BrandLogoProps) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <img
        src={logoImg}
        alt="Bokify logo"
        className="size-8 shrink-0 object-contain sm:size-9"
      />
      <span
        className={cn(
          'font-heading text-xl font-semibold tracking-tight',
          inverted ? 'text-white' : 'text-foreground',
        )}
      >
        Bokify
      </span>
    </span>
  )
}
