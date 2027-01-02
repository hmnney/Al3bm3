import { cn } from '@/lib/utils';

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  step?: number;
  totalSteps?: number;
  className?: string;
}

/**
 * Reusable page header used at the top of every game-setup page. Shows an
 * optional step indicator (e.g. "خطوة 2 من 4") to orient players through the
 * Home → Teams → Categories → Board flow.
 */
export function SectionHeader({
  title,
  subtitle,
  step,
  totalSteps,
  className,
}: SectionHeaderProps) {
  return (
    <header className={cn('flex flex-col items-center text-center', className)}>
      {typeof step === 'number' && typeof totalSteps === 'number' && (
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border-2 border-foreground bg-warning px-4 py-1.5 text-xs font-black text-foreground brutal-sm">
          <span>خطوة {step} من {totalSteps}</span>
        </div>
      )}
      <h1 className="text-4xl font-black leading-tight text-foreground sm:text-5xl md:text-6xl">
        {title}
      </h1>
      {subtitle && (
        <p className="mt-3 max-w-2xl text-base text-muted-foreground sm:text-lg">
          {subtitle}
        </p>
      )}
    </header>
  );
}
