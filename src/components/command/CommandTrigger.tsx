'use client';

import { shortcutLabel } from '@/lib/commandPalette';
import { cn } from '@/lib/utils';
import { Search } from 'lucide-react';
import { forwardRef, useEffect, useState } from 'react';

type Props = {
  onOpen: () => void;
  variant: 'pill' | 'icon';
  className?: string;
};

export const CommandTrigger = forwardRef<HTMLButtonElement, Props>(
  function CommandTrigger({ onOpen, variant, className }, ref) {
    // Resolve the platform after mount so server and client markup match.
    const [label, setLabel] = useState('Ctrl K');
    useEffect(() => {
      setLabel(shortcutLabel(navigator.platform || navigator.userAgent));
    }, []);

    if (variant === 'icon') {
      return (
        <button
          ref={ref}
          type='button'
          aria-label='Search'
          aria-haspopup='dialog'
          onClick={onOpen}
          className={cn(
            'flex h-11 w-11 items-center justify-center rounded-md text-cream',
            className
          )}
        >
          <Search aria-hidden='true' className='h-5 w-5' />
        </button>
      );
    }

    return (
      <button
        ref={ref}
        type='button'
        aria-haspopup='dialog'
        aria-keyshortcuts='Control+K Meta+K'
        onClick={onOpen}
        className={cn(
          'inline-flex items-center gap-2 rounded-full border border-border px-3 py-2 text-sm text-cream-muted transition-colors hover:border-cream/40 hover:text-cream',
          className
        )}
      >
        <Search aria-hidden='true' className='h-4 w-4' />
        <span>Search</span>
        <kbd className='rounded border border-border px-1.5 text-[11px] leading-5'>
          {label}
        </kbd>
      </button>
    );
  }
);
