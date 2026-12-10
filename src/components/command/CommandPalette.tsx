'use client';

import {
  buildPaletteItems,
  filterPaletteItems,
  flattenSections,
  type PaletteItem,
  type PaletteSource,
} from '@/lib/commandPalette';
import { cn } from '@/lib/utils';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Check, CornerDownLeft, Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useLenis } from 'lenis/react';
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';

type Props = {
  open: boolean;
  onClose: () => void;
  source: PaletteSource;
  /** Element to focus on close when nothing better was focused on open. */
  getFallbackFocus?: () => HTMLElement | null;
};

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function CommandPalette({
  open,
  onClose,
  source,
  getFallbackFocus,
}: Props) {
  const router = useRouter();
  const lenis = useLenis();
  const reduce = useReducedMotion();
  const uid = useId();
  const listId = `${uid}-list`;
  const titleId = `${uid}-title`;
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [notice, setNotice] = useState('');

  const items = useMemo(() => buildPaletteItems(source), [source]);
  const sections = useMemo(
    () => filterPaletteItems(items, query),
    [items, query]
  );
  const flat = useMemo(() => flattenSections(sections), [sections]);
  const optionId = (item: PaletteItem) =>
    `${uid}-opt-${item.id.replace(/[^a-zA-Z0-9_-]/g, '_')}`;

  // Reset state each time the palette opens; remember who had focus.
  useEffect(() => {
    if (!open) return;
    returnFocus.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    setQuery('');
    setActive(0);
    setNotice('');
    inputRef.current?.focus();
  }, [open]);

  // Lock body scroll and pause Lenis while open.
  useEffect(() => {
    if (!open) return;
    lenis?.stop();
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
      lenis?.start();
    };
  }, [open, lenis]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  // Keep the active option in view.
  useEffect(() => {
    if (!open) return;
    const el = flat[active]
      ? document.getElementById(optionId(flat[active]))
      : null;
    el?.scrollIntoView({ block: 'nearest' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, flat, open]);

  const close = useCallback(() => {
    onClose();
    const target =
      returnFocus.current && returnFocus.current !== document.body
        ? returnFocus.current
        : (getFallbackFocus?.() ?? null);
    // Wait for the dialog to unmount so focus is not stolen back.
    requestAnimationFrame(() =>
      (target?.isConnected ? target : getFallbackFocus?.())?.focus()
    );
  }, [onClose, getFallbackFocus]);

  const run = useCallback(
    (item: PaletteItem) => {
      if (item.action === 'copy-email' && item.value) {
        navigator.clipboard
          ?.writeText(item.value)
          .then(() => setNotice('Email copied to clipboard'))
          .catch(() => setNotice('Could not copy. ' + item.value));
        return;
      }
      if (!item.href) return;
      if (item.download) {
        const a = document.createElement('a');
        a.href = item.href;
        a.download = '';
        document.body.appendChild(a);
        a.click();
        a.remove();
        close();
        return;
      }
      if (item.external) {
        window.open(item.href, '_blank', 'noopener,noreferrer');
        close();
        return;
      }
      onClose();
      router.push(item.href);
    },
    [close, onClose, router]
  );

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
      return;
    }
    if (e.key === 'Tab') {
      const nodes = Array.from(
        dialogRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []
      );
      if (nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      const current = document.activeElement;
      if (e.shiftKey && current === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && current === last) {
        e.preventDefault();
        first.focus();
      } else if (!dialogRef.current?.contains(current)) {
        e.preventDefault();
        first.focus();
      }
      return;
    }
    if (flat.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive(i => (i + 1) % flat.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive(i => (i - 1 + flat.length) % flat.length);
    } else if (e.key === 'Home') {
      e.preventDefault();
      setActive(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setActive(flat.length - 1);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      run(flat[active]);
    }
  };

  const activeItem = flat[active];
  let index = -1;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key='command-palette'
          className='fixed inset-0 z-[100] flex items-start justify-center px-4 pt-[12vh]'
          initial={{ opacity: reduce ? 1 : 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: reduce ? 1 : 0 }}
          transition={{ duration: reduce ? 0 : 0.15, ease: 'easeOut' }}
          onKeyDown={onKeyDown}
        >
          <div
            aria-hidden='true'
            className='absolute inset-0 bg-black/60 backdrop-blur-sm'
            onClick={close}
          />
          <motion.div
            ref={dialogRef}
            role='dialog'
            aria-modal='true'
            aria-labelledby={titleId}
            initial={{ opacity: reduce ? 1 : 0, scale: reduce ? 1 : 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: reduce ? 1 : 0, scale: reduce ? 1 : 0.97 }}
            transition={{ duration: reduce ? 0 : 0.15, ease: 'easeOut' }}
            className='relative flex max-h-[70vh] w-full max-w-xl flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-2xl'
          >
            <h2 id={titleId} className='sr-only'>
              Command palette
            </h2>
            <div className='flex items-center gap-3 border-b border-border px-4'>
              <Search
                aria-hidden='true'
                className='h-4 w-4 shrink-0 text-cream-muted'
              />
              <input
                ref={inputRef}
                type='text'
                role='combobox'
                aria-label='Search pages, projects, apps, tools and actions'
                aria-expanded={flat.length > 0}
                aria-controls={listId}
                aria-activedescendant={
                  activeItem ? optionId(activeItem) : undefined
                }
                aria-autocomplete='list'
                autoComplete='off'
                autoCorrect='off'
                spellCheck={false}
                placeholder='Search or jump to...'
                value={query}
                onChange={e => setQuery(e.target.value)}
                className='h-12 w-full bg-transparent text-base text-cream placeholder:text-cream-muted focus:outline-none focus-visible:ring-0 focus-visible:ring-offset-0'
              />
              <kbd className='hidden shrink-0 rounded border border-border px-1.5 py-0.5 text-[11px] text-cream-muted sm:block'>
                Esc
              </kbd>
            </div>

            <div
              ref={listRef}
              id={listId}
              role='listbox'
              aria-label='Results'
              data-lenis-prevent
              className='overflow-y-auto overscroll-contain p-2'
            >
              {flat.length === 0 && (
                <p
                  role='presentation'
                  className='px-3 py-8 text-center text-sm text-cream-muted'
                >
                  No results for &ldquo;{query}&rdquo;
                </p>
              )}
              {sections.map(section => (
                <div
                  key={section.group}
                  role='group'
                  aria-label={section.group}
                >
                  <div
                    aria-hidden='true'
                    className='px-3 pb-1 pt-3 text-[11px] font-medium uppercase tracking-wider text-cream-muted'
                  >
                    {section.group}
                  </div>
                  {section.items.map(item => {
                    index += 1;
                    const i = index;
                    const selected = i === active;
                    return (
                      <div
                        key={item.id}
                        id={optionId(item)}
                        role='option'
                        aria-selected={selected}
                        onMouseMove={() => i !== active && setActive(i)}
                        onClick={() => run(item)}
                        className={cn(
                          'flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-3 py-2',
                          selected
                            ? 'bg-surface-elevated text-cream'
                            : 'text-cream-muted'
                        )}
                      >
                        <div className='min-w-0 flex-1'>
                          <div className='truncate text-sm font-medium text-cream'>
                            {item.title}
                          </div>
                          {item.subtitle && (
                            <div className='truncate text-xs text-cream-muted'>
                              {item.subtitle}
                            </div>
                          )}
                        </div>
                        {item.external ? (
                          <ArrowUpRight
                            aria-hidden='true'
                            className='h-4 w-4 shrink-0'
                          />
                        ) : selected ? (
                          <CornerDownLeft
                            aria-hidden='true'
                            className='h-4 w-4 shrink-0'
                          />
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>

            <div className='flex items-center justify-between gap-3 border-t border-border px-4 py-2 text-xs text-cream-muted'>
              <span
                aria-live='polite'
                role='status'
                className='flex min-h-4 items-center gap-1.5'
              >
                {notice && (
                  <>
                    <Check aria-hidden='true' className='h-3.5 w-3.5' />
                    {notice}
                  </>
                )}
              </span>
              <span className='hidden sm:block' aria-hidden='true'>
                Arrows to navigate, Enter to open
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
