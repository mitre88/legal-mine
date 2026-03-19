import { cn } from '@/lib/utils';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info';
  className?: string;
}

const variants = {
  default: 'bg-[rgba(25,41,74,0.56)] text-[#c2d0ef] border-[rgba(132,154,198,0.34)]',
  success: 'bg-[rgba(26,71,58,0.42)] text-[#8de1c4] border-[rgba(94,194,160,0.34)]',
  warning: 'bg-[rgba(88,63,26,0.46)] text-[#ffd090] border-[rgba(232,184,94,0.4)]',
  error: 'bg-[rgba(95,33,49,0.46)] text-[#ffb4c1] border-[rgba(238,128,150,0.36)]',
  info: 'bg-[rgba(34,58,106,0.5)] text-[#9fbeff] border-[rgba(123,154,223,0.4)]',
};

export function Badge({ children, variant = 'default', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-1 rounded-md text-[11px] font-medium border backdrop-blur-sm',
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
