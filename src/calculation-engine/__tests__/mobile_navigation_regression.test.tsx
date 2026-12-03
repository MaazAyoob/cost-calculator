import React from 'react';
import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import fs from 'node:fs';
import path from 'node:path';
import { WebsiteHeader } from '../../components/layout/WebsiteHeader';

describe('Mobile Navigation & Hamburger Drawer Regression Tests', () => {
  it('1. WebsiteHeader renders mobile menu toggle button cleanly with proper accessibility attributes', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={['/']}>
        <WebsiteHeader />
      </MemoryRouter>
    );

    expect(html).toContain('data-testid="mobile-menu-toggle"');
    expect(html).toContain('aria-controls="mobile-navigation-drawer"');
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain('aria-label="Open navigation menu"');
  });

  it('2. Mobile drawer renders OUTSIDE <header> as a full-viewport overlay (no top-full or calc(100dvh-100%) zero-height trap)', () => {
    const headerSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/components/layout/WebsiteHeader.tsx'),
      'utf8'
    );

    // Confirm </header> closes BEFORE the mobile navigation drawer starts
    const headerEndIdx = headerSrc.indexOf('</header>');
    const drawerStartIdx = headerSrc.indexOf('id="mobile-navigation-drawer"');
    expect(headerEndIdx).toBeGreaterThan(-1);
    expect(drawerStartIdx).toBeGreaterThan(headerEndIdx);

    // Must never regress to broken top-full + h-[calc(100dvh-100%)] inside sticky/backdrop header
    expect(headerSrc).not.toContain('h-[calc(100dvh-100%)]');
    expect(headerSrc).not.toContain('fixed inset-x-0 top-full');

    // Uses full-viewport overlay + dedicated close button + functional state toggle + Escape/route reset
    expect(headerSrc).toContain('fixed inset-0 z-[100] bg-[#F8F8F6] flex flex-col');
    expect(headerSrc).toContain('setMobileMenuOpen((prev) => !prev)');
    expect(headerSrc).toContain('data-testid="mobile-menu-close"');
    expect(headerSrc).toContain('setMobileMenuOpen(false)');
    expect(headerSrc).toContain('[location.pathname, location.hash]');
    expect(headerSrc).toContain('touchstart');
  });

  it('3. Tailwind v4 theme defines --breakpoint-xs so xs: classes in WebsiteHeader and steps actually activate', () => {
    const globalsCss = fs.readFileSync(
      path.resolve(process.cwd(), 'src/styles/globals.css'),
      'utf8'
    );
    expect(globalsCss).toContain('--breakpoint-xs:');
  });

  it('4. WebsiteHeader mobile drawer contains all essential navigation items including Blog', () => {
    const headerSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/components/layout/WebsiteHeader.tsx'),
      'utf8'
    );
    const drawerMarkup = headerSrc.slice(headerSrc.indexOf('id="mobile-navigation-drawer"'));

    expect(drawerMarkup).toContain('Plan My Home');
    expect(drawerMarkup).toContain('Sample Report (PDF)');
    expect(drawerMarkup).toContain('How It Works');
    expect(drawerMarkup).toContain('Pricing');
    expect(drawerMarkup).toContain('Consult an Expert');
    expect(drawerMarkup).toContain('Blog');
    expect(drawerMarkup).toContain('For Professionals');
    expect(drawerMarkup).toContain('Estimate Summary');
    expect(drawerMarkup).toContain('Get My Report');
  });
});
