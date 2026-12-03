import React, { useEffect } from 'react';

export interface ArticleStructuredDataInput {
  headline: string;
  description: string;
  image?: string | null;
  authorName: string;
  datePublished?: string | null;
  dateModified?: string | null;
  url: string;
  articleSection?: string;
}

export function buildArticleJsonLd(input: ArticleStructuredDataInput): Record<string, unknown> {
  const origin = 'https://hutty.in';
  const absoluteImage =
    input.image && /^https?:\/\//i.test(input.image)
      ? input.image
      : input.image
      ? `${origin}${input.image.startsWith('/') ? '' : '/'}${input.image}`
      : `${origin}/og-preview.png`;

  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: input.headline,
    description: input.description,
    image: [absoluteImage],
    author: {
      '@type': 'Person',
      name: input.authorName || 'Hutty Editorial Team',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Hutty',
      url: origin,
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': input.url,
    },
    ...(input.datePublished ? { datePublished: input.datePublished } : {}),
    ...(input.dateModified ? { dateModified: input.dateModified } : {}),
    ...(input.articleSection ? { articleSection: input.articleSection } : {}),
  };
}

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  canonicalUrl?: string;
  ogType?: 'website' | 'article';
  ogImage?: string;
  structuredData?: Record<string, unknown> | null;
}

function setMetaAttr(selector: string, attr: string, value: string): void {
  const el = document.querySelector(selector);
  if (el) el.setAttribute(attr, value);
}

export const SEO: React.FC<SEOProps> = ({
  title = 'Hutty — Understand your home before you build',
  description = 'Plan your house, see how much it may cost, understand the materials you may need, and get help from experts when you need it.',
  keywords = 'Hutty, home construction planning, residential cost estimator, Bangalore house planning, construction cost calculator, materials needed',
  canonicalUrl,
  ogType = 'website',
  ogImage,
  structuredData = null,
}) => {
  useEffect(() => {
    document.title = title;

    setMetaAttr('meta[name="description"]', 'content', description);
    setMetaAttr('meta[name="title"]', 'content', title);
    setMetaAttr('meta[name="keywords"]', 'content', keywords);

    setMetaAttr('meta[property="og:title"]', 'content', title);
    setMetaAttr('meta[property="og:description"]', 'content', description);
    setMetaAttr('meta[property="og:type"]', 'content', ogType);

    setMetaAttr('meta[name="twitter:title"]', 'content', title);
    setMetaAttr('meta[name="twitter:description"]', 'content', description);

    const resolvedCanonical =
      canonicalUrl ||
      (typeof window !== 'undefined' ? `https://hutty.in${window.location.pathname}` : 'https://hutty.in/');

    setMetaAttr('link[rel="canonical"]', 'href', resolvedCanonical);
    setMetaAttr('meta[property="og:url"]', 'content', resolvedCanonical);
    setMetaAttr('meta[name="twitter:url"]', 'content', resolvedCanonical);

    if (ogImage) {
      const absoluteImg = /^https?:\/\//i.test(ogImage)
        ? ogImage
        : `https://hutty.in${ogImage.startsWith('/') ? '' : '/'}${ogImage}`;
      setMetaAttr('meta[property="og:image"]', 'content', absoluteImg);
      setMetaAttr('meta[name="twitter:image"]', 'content', absoluteImg);
    }

    const scriptId = 'hutty-dynamic-jsonld';
    const existingScript = document.getElementById(scriptId);
    if (structuredData) {
      const scriptEl = existingScript || document.createElement('script');
      scriptEl.id = scriptId;
      scriptEl.setAttribute('type', 'application/ld+json');
      scriptEl.textContent = JSON.stringify(structuredData);
      if (!existingScript) {
        document.head.appendChild(scriptEl);
      }
    } else if (existingScript) {
      existingScript.remove();
    }

    return () => {
      const tailScript = document.getElementById(scriptId);
      if (tailScript) tailScript.remove();
    };
  }, [title, description, keywords, canonicalUrl, ogType, ogImage, structuredData]);

  return null;
};
