'use client';

import { CommandPalette } from '@/components/command/CommandPalette';
import { CommandTrigger } from '@/components/command/CommandTrigger';
import {
  getApps,
  getContact,
  getProjects,
  getSite,
  getTools,
} from '@/lib/content';
import { isOpenShortcut, type PaletteSource } from '@/lib/commandPalette';
import { isPlainAnchor } from '@/lib/nav';
import { cn } from '@/lib/utils';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
} from 'framer-motion';
import { Download, Menu, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLenis } from 'lenis/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export function Header() {
  const site = getSite();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const pillRef = useRef<HTMLButtonElement>(null);
  const iconRef = useRef<HTMLButtonElement>(null);
  const paletteSource = useMemo<PaletteSource>(
    () => ({
      nav: site.nav.links,
      resume: site.nav.resume,
      projects: getProjects().items,
      apps: getApps().items,
      tools: getTools().items,
      email: getContact().email,
      newsletterHref: site.newsletter.href,
    }),
    [site]
  );
  const getFallbackFocus = useCallback(() => {
    const pill = pillRef.current;
    return pill && pill.offsetParent !== null ? pill : iconRef.current;
  }, []);

  // Ctrl/Cmd+K anywhere, or "/" when focus is not in an input.
  useEffect(() => {
    const onKeydown = (e: KeyboardEvent) => {
      if (!isOpenShortcut(e)) return;
      e.preventDefault();
      setPaletteOpen(true);
    };
    document.addEventListener('keydown', onKeydown);
    return () => document.removeEventListener('keydown', onKeydown);
  }, []);
  const lenis = useLenis();
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, 'change', latest => {
    setScrolled(latest > 24);
  });

  // Lock body scroll + pause Lenis while the mobile menu is open so the two
  // scroll systems never fight each other. The link list opts out with
  // data-lenis-prevent so it can still scroll on short screens.
  useEffect(() => {
    if (!open) return;
    lenis?.stop();
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
      lenis?.start();
    };
  }, [open, lenis]);

  // Close the mobile menu on route change (no-op when already closed).
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Close the mobile menu on Escape.
  useEffect(() => {
    if (!open) return;
    const onKeydown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKeydown);
    return () => document.removeEventListener('keydown', onKeydown);
  }, [open]);

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        'sticky top-0 z-50 border-b transition-colors duration-300',
        scrolled
          ? 'border-border bg-background/90 backdrop-blur-xl'
          : 'border-border/60 bg-background/80 backdrop-blur-xl'
      )}
    >
      <nav
        aria-label='Main navigation'
        className='container flex h-16 items-center justify-between px-6'
      >
        <Link
          href='/'
          aria-current={pathname === '/' ? 'page' : undefined}
          className='text-[20px] font-black tracking-tight text-cream transition-opacity hover:opacity-80'
        >
          {site.brand.wordmark}
        </Link>

        <div className='hidden items-center gap-8 lg:flex'>
          {site.nav.links.map(link => {
            const active = pathname === link.href;
            const className = cn(
              'relative text-base font-medium transition-colors',
              active ? 'text-cream' : 'text-cream-muted hover:text-cream'
            );
            const underline = active && (
              <motion.span
                layoutId='nav-underline'
                className='absolute -bottom-1 left-0 right-0 h-px bg-cream'
              />
            );

            if (isPlainAnchor(link.href)) {
              return (
                <a
                  key={link.href}
                  href={link.href}
                  aria-current={active ? 'page' : undefined}
                  className={className}
                >
                  {link.label}
                  {underline}
                </a>
              );
            }

            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? 'page' : undefined}
                className={className}
              >
                {link.label}
                {underline}
              </Link>
            );
          })}
          <CommandTrigger
            ref={pillRef}
            variant='pill'
            onOpen={() => setPaletteOpen(true)}
          />
          <a
            href={site.nav.resume.href}
            download
            className='inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-medium text-cream transition-all hover:border-cream/40 hover:bg-surface-elevated hover:scale-[1.03] motion-reduce:hover:scale-100'
          >
            <Download className='h-4 w-4' />
            {site.nav.resume.label}
          </a>
        </div>

        <div className='flex items-center lg:hidden'>
          <CommandTrigger
            ref={iconRef}
            variant='icon'
            onOpen={() => setPaletteOpen(true)}
          />
          <button
            type='button'
            aria-expanded={open}
            aria-controls='mobile-menu'
            aria-label={open ? 'Close menu' : 'Open menu'}
            className='h-11 w-11 rounded-md text-cream flex items-center justify-center'
            onClick={() => setOpen(!open)}
          >
            {open ? <X className='h-6 w-6' /> : <Menu className='h-6 w-6' />}
          </button>
        </div>
      </nav>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        source={paletteSource}
        getFallbackFocus={getFallbackFocus}
      />

      <AnimatePresence>
        {open && (
          <motion.div
            id='mobile-menu'
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className='border-t border-border lg:hidden'
          >
            <div
              data-lenis-prevent
              className='container max-h-[calc(100vh-64px)] space-y-1 overflow-y-auto overscroll-contain px-6 py-4'
            >
              {site.nav.links.map(link => {
                if (isPlainAnchor(link.href)) {
                  return (
                    <a
                      key={link.href}
                      href={link.href}
                      aria-current={pathname === link.href ? 'page' : undefined}
                      onClick={() => setOpen(false)}
                      className={cn(
                        'block py-3 text-base font-medium transition-colors hover:text-cream',
                        pathname === link.href
                          ? 'text-cream'
                          : 'text-cream-muted'
                      )}
                    >
                      {link.label}
                    </a>
                  );
                }

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={pathname === link.href ? 'page' : undefined}
                    onClick={() => setOpen(false)}
                    className={cn(
                      'block py-3 text-base font-medium transition-colors hover:text-cream',
                      pathname === link.href ? 'text-cream' : 'text-cream-muted'
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}
              <a
                href={site.nav.resume.href}
                download
                onClick={() => setOpen(false)}
                className='mt-2 flex items-center gap-2 py-3 text-base font-medium text-cream'
              >
                <Download className='h-4 w-4' />
                {site.nav.resume.label}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
