import { PrismaClient } from '@prisma/client';
import crypto from 'crypto';
import { isSafeBlogUrl, sanitizeBlogHtml, slugifyBlogTitle } from '../utils/htmlSanitizer';

export type BlogStatusType = 'DRAFT' | 'PUBLISHED';

export interface BlogPostDTO {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  contentHtml: string;
  featuredImageUrl: string | null;
  category: string;
  author: string;
  seoTitle: string | null;
  metaDescription: string | null;
  status: BlogStatusType;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBlogInput {
  title: string;
  slug?: string;
  excerpt: string;
  contentHtml: string;
  featuredImageUrl?: string | null;
  category: string;
  author: string;
  seoTitle?: string | null;
  metaDescription?: string | null;
  status?: BlogStatusType;
}

export interface UpdateBlogInput {
  title?: string;
  slug?: string;
  excerpt?: string;
  contentHtml?: string;
  featuredImageUrl?: string | null;
  category?: string;
  author?: string;
  seoTitle?: string | null;
  metaDescription?: string | null;
  status?: BlogStatusType;
}

export interface BlogAdminStats {
  total: number;
  published: number;
  drafts: number;
  recentlyUpdated: number;
}

export interface PublicBlogListResult {
  posts: BlogPostDTO[];
  featuredPost: BlogPostDTO | null;
  categories: string[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

const DEFAULT_EDITORIAL_POSTS: BlogPostDTO[] = [
  {
    id: 'blog-seed-bbmp-setbacks',
    title: 'Understanding BBMP & BDA Setback Rules Before You Plan a 30×40 Home',
    slug: 'understanding-bbmp-bda-setback-rules-30x40-home',
    excerpt:
      'How mandatory front, rear, and side margins shape your ground coverage, stilt parking options, and net carpet area on standard Indian residential plots.',
    contentHtml: `
      <p>Before finalizing room sizes or choosing between a duplex and a G+2 layout, every homeowner in Bengaluru must understand how statutory setback margins determine buildable ground coverage.</p>
      <h2>Why Setbacks Matter More Than Plot Area</h2>
      <p>On a typical <strong>30' × 40' (1,200 sq.ft.)</strong> residential plot, municipal building bye-laws require open space along the front road, rear boundary, and both side margins to preserve natural daylight, ventilation, and emergency access.</p>
      <ul>
        <li><strong>Front setback</strong> governs driveway apron clearance, compound gate swing, and overhead balcony projections.</li>
        <li><strong>Rear and side margins</strong> define where wet shafts, kitchen utilities, and natural cross-ventilation windows can sit cleanly.</li>
        <li><strong>Stilt parking tradeoffs</strong> affect whether your living room stays at ground level or lifts onto the first floor.</li>
      </ul>
      <blockquote><p>Measure net usable floor plate after setbacks before ordering structural drawings or committing contractor rates per square foot.</p></blockquote>
      <h3>Practical Checklist Before Starting Design</h3>
      <ol>
        <li>Verify your road width and local authority jurisdiction (BBMP, BDA, BMRDA, or MUDA).</li>
        <li>Confirm underground sump and rainwater harvesting pit locations within permitted setbacks.</li>
        <li>Compare Ground + 1 duplex against Stilt + 2 floors inside the Hutty planning calculator.</li>
      </ol>
    `.trim(),
    featuredImageUrl: '/images/blog-setbacks.svg',
    category: 'Site & Bye-Laws',
    author: 'Hutty Engineering Desk',
    seoTitle: 'BBMP & BDA Setback Rules for 30×40 Plots | Hutty Guides',
    metaDescription:
      'Learn how BBMP and BDA setback rules impact ground coverage, parking, and usable floor area for 30×40 Indian residential plots.',
    status: 'PUBLISHED',
    publishedAt: '2026-11-18T09:30:00.000Z',
    createdAt: '2026-11-18T09:00:00.000Z',
    updatedAt: '2026-11-18T09:30:00.000Z',
  },
  {
    id: 'blog-seed-fe550d-steel',
    title: 'Fe-550D TMT Steel vs Standard Grades: Budgeting Structure Without Over-Designing',
    slug: 'fe550d-tmt-steel-vs-standard-grades-home-structure',
    excerpt:
      'A clear breakdown of steel tonnage per sq.ft., ductility ratios in IS-456:2000 residential frames, and how bar diameter scheduling saves lakhs cleanly.',
    contentHtml: `
      <p>Structural steel and cement routinely account for the single largest material slice of a grey-structure contract. Choosing the right ductility grade directly protects your RCC frame during seismic loads.</p>
      <h2>What the "D" in Fe-550D Actually Guarantees</h2>
      <p>Unlike standard Fe-500 or non-ductile bars, <strong>Fe-550D</strong> balances higher yield strength with guaranteed elongation capacity so columns and beams absorb energy without brittle failure.</p>
      <ul>
        <li>Typical residential G+1 to G+3 homes consume <strong>3.5 to 4.2 kg of TMT steel per sq.ft.</strong> of built-up area depending on column spans and soil bearing capacity.</li>
        <li>Stilt parking open bays and cantilevered balconies noticeably increase slab and beam reinforcement demand.</li>
        <li>Separating footing, plinth beam, column, and slab schedules prevents wasteful over-ordering by site contractors.</li>
      </ul>
      <h2>Keeping Structural Costs Predictable</h2>
      <p>Locking your floor count, overhang projection, and column grid early lets your structural engineer optimize bar bending schedules cleanly instead of adding conservative steel safety margins on site.</p>
    `.trim(),
    featuredImageUrl: '/images/blog-steel.svg',
    category: 'Structural Engineering',
    author: 'Ar. Ramesh Nambiar',
    seoTitle: 'Fe-550D TMT Steel Guide for Indian Home Construction | Hutty',
    metaDescription:
      'Understand TMT steel grades, residential kg/sq.ft. consumption, and IS-456 structural cost drivers before hiring a contractor.',
    status: 'PUBLISHED',
    publishedAt: '2026-11-10T11:00:00.000Z',
    createdAt: '2026-11-10T10:15:00.000Z',
    updatedAt: '2026-11-10T11:00:00.000Z',
  },
  {
    id: 'blog-seed-spec-tiers',
    title: 'Essential vs Premium vs Luxury Finishes: Where Home Budgets Actually Diverge',
    slug: 'essential-vs-premium-vs-luxury-construction-finishes',
    excerpt:
      'Why structural RCC costs remain largely fixed across tiers while flooring, joinery, glazing, and sanitary hardware drive a ₹500–₹900/sq.ft. spread.',
    contentHtml: `
      <p>Homeowners comparing contractor turnkey quotes often see ₹1,850/sq.ft. alongside ₹2,650/sq.ft. without understanding what actually changes inside the house.</p>
      <h2>Where the Money Stays Constant</h2>
      <p>Excavation, PCC bed, isolated footings, plinth beams, columns, slabs, brickwork, and internal plastering should never be downgraded simply to hit a cheaper specification tier.</p>
      <h2>Where Tiers Legitimately Separate</h2>
      <ul>
        <li><strong>Flooring &amp; Skirting:</strong> Vitrified 600×600 tiles vs large-format double-charge porcelain vs natural Italian marble slabs.</li>
        <li><strong>Windows &amp; Doors:</strong> UPVC double-track sliders vs engineered teak veneer main doors and acoustic UPVC glazing.</li>
        <li><strong>Plumbing &amp; Electrical:</strong> Standard ISI CPVC &amp; modular switches vs concealed wall-hung cisterns, diverter valves, and surge-protected distribution boards.</li>
      </ul>
      <blockquote><p>Spend first on concealed piping, waterproofing, and RCC durability; surface finishes can always be staged cleanly within your budget envelope.</p></blockquote>
    `.trim(),
    featuredImageUrl: '/images/blog-specs.svg',
    category: 'Cost Planning',
    author: 'Hutty Cost Research Team',
    seoTitle: 'Essential vs Premium vs Luxury Home Construction Costs | Hutty',
    metaDescription:
      'Compare Essential, Premium, and Luxury finish specifications for Indian residential home construction and see where per-sq.ft. costs diverge.',
    status: 'PUBLISHED',
    publishedAt: '2026-11-02T08:45:00.000Z',
    createdAt: '2026-11-02T08:00:00.000Z',
    updatedAt: '2026-11-02T08:45:00.000Z',
  },
];

function serializePrismaPost(row: any): BlogPostDTO {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt,
    contentHtml: row.contentHtml,
    featuredImageUrl: row.featuredImageUrl ?? null,
    category: row.category,
    author: row.author,
    seoTitle: row.seoTitle ?? null,
    metaDescription: row.metaDescription ?? null,
    status: row.status === 'PUBLISHED' ? 'PUBLISHED' : 'DRAFT',
    publishedAt: row.publishedAt ? new Date(row.publishedAt).toISOString() : null,
    createdAt: new Date(row.createdAt).toISOString(),
    updatedAt: new Date(row.updatedAt).toISOString(),
  };
}

export class BlogService {
  private prisma: PrismaClient | null = null;
  private inMemoryPosts = new Map<string, BlogPostDTO>();

  constructor() {
    if (process.env.DATABASE_URL) {
      try {
        this.prisma = new PrismaClient();
      } catch {
        this.prisma = null;
      }
    }
    this.seedDefaults();
  }

  public seedDefaults(): void {
    for (const post of DEFAULT_EDITORIAL_POSTS) {
      this.inMemoryPosts.set(post.id, { ...post });
    }
  }

  public clearAllForTesting(): void {
    this.inMemoryPosts.clear();
  }

  private async canUsePrisma(): Promise<boolean> {
    if (!this.prisma) return false;
    try {
      await (this.prisma as any).blogPost.count();
      return true;
    } catch {
      return false;
    }
  }

  private validateImageField(url: string | null | undefined): string | null {
    if (url === undefined || url === null) return null;
    const trimmed = String(url).trim();
    if (!trimmed) return null;
    if (!isSafeBlogUrl(trimmed)) {
      throw new Error('Invalid featured image URL. Must be an HTTPS, HTTP, or local /uploads path.');
    }
    return trimmed;
  }

  private async ensureUniqueSlug(desiredSlug: string, excludeId?: string): Promise<string> {
    const base = slugifyBlogTitle(desiredSlug);
    const useDb = await this.canUsePrisma();

    if (useDb && this.prisma) {
      let candidate = base;
      let counter = 1;
      while (true) {
        const existing = await (this.prisma as any).blogPost.findUnique({ where: { slug: candidate } });
        if (!existing || existing.id === excludeId) {
          return candidate;
        }
        counter += 1;
        candidate = `${base}-${counter}`;
      }
    }

    let candidate = base;
    let counter = 1;
    const existingSlugs = new Set(
      Array.from(this.inMemoryPosts.values())
        .filter((p) => p.id !== excludeId)
        .map((p) => p.slug)
    );
    while (existingSlugs.has(candidate)) {
      counter += 1;
      candidate = `${base}-${counter}`;
    }
    return candidate;
  }

  /**
   * Public listing: ONLY returns PUBLISHED articles sorted newest first.
   */
  public async getPublicBlogs(options?: {
    category?: string;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<PublicBlogListResult> {
    const category = options?.category?.trim();
    const search = options?.search?.trim().toLowerCase();
    const page = Math.max(1, Number(options?.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(options?.limit) || 9));

    let allPublished: BlogPostDTO[] = [];
    const useDb = await this.canUsePrisma();

    if (useDb && this.prisma) {
      const rows = await (this.prisma as any).blogPost.findMany({
        where: { status: 'PUBLISHED' },
        orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
      });
      allPublished = rows.map(serializePrismaPost);
    } else {
      allPublished = Array.from(this.inMemoryPosts.values())
        .filter((p) => p.status === 'PUBLISHED')
        .sort((a, b) => {
          const da = new Date(a.publishedAt || a.createdAt).getTime();
          const db = new Date(b.publishedAt || b.createdAt).getTime();
          return db - da;
        });
    }

    const categories = Array.from(new Set(allPublished.map((p) => p.category).filter(Boolean))).sort();
    const featuredPost = allPublished[0] ?? null;

    let filtered = allPublished;
    if (category && category.toUpperCase() !== 'ALL') {
      filtered = filtered.filter((p) => p.category.toLowerCase() === category.toLowerCase());
    }
    if (search) {
      filtered = filtered.filter(
        (p) =>
          p.title.toLowerCase().includes(search) ||
          p.excerpt.toLowerCase().includes(search) ||
          p.category.toLowerCase().includes(search) ||
          p.author.toLowerCase().includes(search)
      );
    }

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const startIdx = (safePage - 1) * limit;
    const posts = filtered.slice(startIdx, startIdx + limit);

    return {
      posts,
      featuredPost,
      categories,
      pagination: {
        total,
        page: safePage,
        limit,
        totalPages,
      },
    };
  }

  /**
   * Public single article lookup: STRICTLY rejects DRAFT or missing slugs (returns null -> 404).
   */
  public async getPublicBlogBySlug(
    slug: string
  ): Promise<{ post: BlogPostDTO; relatedPosts: BlogPostDTO[] } | null> {
    const cleanSlug = String(slug || '').trim().toLowerCase();
    if (!cleanSlug) return null;

    let allPublished: BlogPostDTO[] = [];
    const useDb = await this.canUsePrisma();

    if (useDb && this.prisma) {
      const target = await (this.prisma as any).blogPost.findUnique({ where: { slug: cleanSlug } });
      if (!target || target.status !== 'PUBLISHED') {
        return null;
      }
      const post = serializePrismaPost(target);
      const candidates = await (this.prisma as any).blogPost.findMany({
        where: {
          status: 'PUBLISHED',
          NOT: { id: post.id },
        },
        orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
        take: 10,
      });
      allPublished = candidates.map(serializePrismaPost);
      const sameCategory = allPublished.filter((p) => p.category === post.category);
      const others = allPublished.filter((p) => p.category !== post.category);
      return {
        post,
        relatedPosts: [...sameCategory, ...others].slice(0, 3),
      };
    }

    const target = Array.from(this.inMemoryPosts.values()).find(
      (p) => p.slug === cleanSlug && p.status === 'PUBLISHED'
    );
    if (!target) {
      return null;
    }

    const others = Array.from(this.inMemoryPosts.values())
      .filter((p) => p.status === 'PUBLISHED' && p.id !== target.id)
      .sort((a, b) => new Date(b.publishedAt || b.createdAt).getTime() - new Date(a.publishedAt || a.createdAt).getTime());

    const sameCategory = others.filter((p) => p.category === target.category);
    const differentCategory = others.filter((p) => p.category !== target.category);

    return {
      post: { ...target },
      relatedPosts: [...sameCategory, ...differentCategory].slice(0, 3),
    };
  }

  /**
   * Admin list + dashboard stats: includes BOTH DRAFT and PUBLISHED posts.
   */
  public async getAdminBlogs(options?: {
    status?: string;
    search?: string;
  }): Promise<{ posts: BlogPostDTO[]; stats: BlogAdminStats }> {
    const useDb = await this.canUsePrisma();
    let allPosts: BlogPostDTO[] = [];

    if (useDb && this.prisma) {
      const rows = await (this.prisma as any).blogPost.findMany({
        orderBy: [{ updatedAt: 'desc' }, { createdAt: 'desc' }],
      });
      allPosts = rows.map(serializePrismaPost);
    } else {
      allPosts = Array.from(this.inMemoryPosts.values()).sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      );
    }

    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const stats: BlogAdminStats = {
      total: allPosts.length,
      published: allPosts.filter((p) => p.status === 'PUBLISHED').length,
      drafts: allPosts.filter((p) => p.status === 'DRAFT').length,
      recentlyUpdated: allPosts.filter((p) => new Date(p.updatedAt).getTime() >= sevenDaysAgo).length,
    };

    let filtered = allPosts;
    const statusFilter = options?.status?.toUpperCase();
    if (statusFilter === 'PUBLISHED' || statusFilter === 'DRAFT') {
      filtered = filtered.filter((p) => p.status === statusFilter);
    }

    const search = options?.search?.trim().toLowerCase();
    if (search) {
      filtered = filtered.filter(
        (p) =>
          p.title.toLowerCase().includes(search) ||
          p.slug.toLowerCase().includes(search) ||
          p.category.toLowerCase().includes(search) ||
          p.author.toLowerCase().includes(search)
      );
    }

    return { posts: filtered, stats };
  }

  public async getAdminBlogById(id: string): Promise<BlogPostDTO | null> {
    const useDb = await this.canUsePrisma();
    if (useDb && this.prisma) {
      const row = await (this.prisma as any).blogPost.findUnique({ where: { id } });
      return row ? serializePrismaPost(row) : null;
    }
    const found = this.inMemoryPosts.get(id);
    return found ? { ...found } : null;
  }

  public async createBlog(input: CreateBlogInput): Promise<BlogPostDTO> {
    const title = String(input.title || '').trim();
    const excerpt = String(input.excerpt || '').trim();
    const category = String(input.category || '').trim() || 'Cost Planning';
    const author = String(input.author || '').trim() || 'Hutty Editorial Team';

    if (title.length < 3) {
      throw new Error('Article title must be at least 3 characters.');
    }
    if (excerpt.length < 10) {
      throw new Error('Article excerpt must be at least 10 characters.');
    }

    const sanitizedHtml = sanitizeBlogHtml(input.contentHtml || '');
    if (!sanitizedHtml) {
      throw new Error('Article content cannot be empty.');
    }

    const slug = await this.ensureUniqueSlug(input.slug?.trim() || title);
    const featuredImageUrl = this.validateImageField(input.featuredImageUrl);
    const status: BlogStatusType = input.status === 'PUBLISHED' ? 'PUBLISHED' : 'DRAFT';
    const now = new Date();
    const publishedAt = status === 'PUBLISHED' ? now : null;

    const seoTitle = input.seoTitle?.trim() || `${title} | Hutty`;
    const metaDescription = input.metaDescription?.trim() || excerpt.slice(0, 160);

    const useDb = await this.canUsePrisma();
    if (useDb && this.prisma) {
      const created = await (this.prisma as any).blogPost.create({
        data: {
          title,
          slug,
          excerpt,
          contentHtml: sanitizedHtml,
          featuredImageUrl,
          category,
          author,
          seoTitle,
          metaDescription,
          status,
          publishedAt,
        },
      });
      return serializePrismaPost(created);
    }

    const dto: BlogPostDTO = {
      id: crypto.randomUUID(),
      title,
      slug,
      excerpt,
      contentHtml: sanitizedHtml,
      featuredImageUrl,
      category,
      author,
      seoTitle,
      metaDescription,
      status,
      publishedAt: publishedAt ? publishedAt.toISOString() : null,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    };
    this.inMemoryPosts.set(dto.id, dto);
    return { ...dto };
  }

  public async updateBlog(id: string, input: UpdateBlogInput): Promise<BlogPostDTO> {
    const existing = await this.getAdminBlogById(id);
    if (!existing) {
      throw new Error('Blog article not found.');
    }

    const title = input.title !== undefined ? String(input.title).trim() : existing.title;
    if (title.length < 3) {
      throw new Error('Article title must be at least 3 characters.');
    }

    const excerpt = input.excerpt !== undefined ? String(input.excerpt).trim() : existing.excerpt;
    if (excerpt.length < 10) {
      throw new Error('Article excerpt must be at least 10 characters.');
    }

    const contentHtml =
      input.contentHtml !== undefined ? sanitizeBlogHtml(input.contentHtml) : existing.contentHtml;
    if (!contentHtml) {
      throw new Error('Article content cannot be empty.');
    }

    const slug =
      input.slug !== undefined && input.slug.trim() !== existing.slug
        ? await this.ensureUniqueSlug(input.slug.trim() || title, id)
        : existing.slug;

    const featuredImageUrl =
      input.featuredImageUrl !== undefined
        ? this.validateImageField(input.featuredImageUrl)
        : existing.featuredImageUrl;

    const category =
      input.category !== undefined ? String(input.category).trim() || 'Cost Planning' : existing.category;
    const author =
      input.author !== undefined ? String(input.author).trim() || 'Hutty Editorial Team' : existing.author;

    const seoTitle = input.seoTitle !== undefined ? (input.seoTitle?.trim() || null) : existing.seoTitle;
    const metaDescription =
      input.metaDescription !== undefined ? (input.metaDescription?.trim() || null) : existing.metaDescription;

    const status: BlogStatusType =
      input.status === 'PUBLISHED' ? 'PUBLISHED' : input.status === 'DRAFT' ? 'DRAFT' : existing.status;

    const now = new Date();
    const publishedAt =
      status === 'PUBLISHED'
        ? existing.publishedAt
          ? new Date(existing.publishedAt)
          : now
        : existing.publishedAt
        ? new Date(existing.publishedAt)
        : null;

    const useDb = await this.canUsePrisma();
    if (useDb && this.prisma) {
      const updated = await (this.prisma as any).blogPost.update({
        where: { id },
        data: {
          title,
          slug,
          excerpt,
          contentHtml,
          featuredImageUrl,
          category,
          author,
          seoTitle,
          metaDescription,
          status,
          publishedAt,
        },
      });
      return serializePrismaPost(updated);
    }

    const dto: BlogPostDTO = {
      ...existing,
      title,
      slug,
      excerpt,
      contentHtml,
      featuredImageUrl,
      category,
      author,
      seoTitle,
      metaDescription,
      status,
      publishedAt: publishedAt ? publishedAt.toISOString() : null,
      updatedAt: now.toISOString(),
    };
    this.inMemoryPosts.set(id, dto);
    return { ...dto };
  }

  public async publishBlog(id: string): Promise<BlogPostDTO> {
    const existing = await this.getAdminBlogById(id);
    if (!existing) {
      throw new Error('Blog article not found.');
    }

    const now = new Date();
    const publishedAt = existing.publishedAt ? new Date(existing.publishedAt) : now;

    const useDb = await this.canUsePrisma();
    if (useDb && this.prisma) {
      const updated = await (this.prisma as any).blogPost.update({
        where: { id },
        data: {
          status: 'PUBLISHED',
          publishedAt,
        },
      });
      return serializePrismaPost(updated);
    }

    const dto: BlogPostDTO = {
      ...existing,
      status: 'PUBLISHED',
      publishedAt: publishedAt.toISOString(),
      updatedAt: now.toISOString(),
    };
    this.inMemoryPosts.set(id, dto);
    return { ...dto };
  }

  public async unpublishBlog(id: string): Promise<BlogPostDTO> {
    const existing = await this.getAdminBlogById(id);
    if (!existing) {
      throw new Error('Blog article not found.');
    }

    const now = new Date();
    const useDb = await this.canUsePrisma();
    if (useDb && this.prisma) {
      const updated = await (this.prisma as any).blogPost.update({
        where: { id },
        data: {
          status: 'DRAFT',
        },
      });
      return serializePrismaPost(updated);
    }

    const dto: BlogPostDTO = {
      ...existing,
      status: 'DRAFT',
      updatedAt: now.toISOString(),
    };
    this.inMemoryPosts.set(id, dto);
    return { ...dto };
  }

  public async deleteBlog(id: string): Promise<boolean> {
    const existing = await this.getAdminBlogById(id);
    if (!existing) {
      throw new Error('Blog article not found.');
    }

    const useDb = await this.canUsePrisma();
    if (useDb && this.prisma) {
      await (this.prisma as any).blogPost.delete({ where: { id } });
      return true;
    }

    this.inMemoryPosts.delete(id);
    return true;
  }

  /**
   * Generates dynamic XML sitemap including core public routes + ONLY PUBLISHED blog URLs.
   */
  public async generateSitemapXml(siteOrigin = 'https://hutty.in'): Promise<string> {
    const cleanOrigin = siteOrigin.replace(/\/+$/, '');
    const { posts } = await this.getPublicBlogs({ page: 1, limit: 100 });

    const staticUrls = [
      { loc: `${cleanOrigin}/`, changefreq: 'weekly', priority: '1.0' },
      { loc: `${cleanOrigin}/calculator`, changefreq: 'weekly', priority: '0.9' },
      { loc: `${cleanOrigin}/how-it-works`, changefreq: 'monthly', priority: '0.8' },
      { loc: `${cleanOrigin}/pricing`, changefreq: 'monthly', priority: '0.8' },
      { loc: `${cleanOrigin}/consult`, changefreq: 'weekly', priority: '0.8' },
      { loc: `${cleanOrigin}/blogs`, changefreq: 'daily', priority: '0.9' },
    ];

    const blogUrls = posts.map((post) => {
      const lastmod = (post.updatedAt || post.publishedAt || post.createdAt).slice(0, 10);
      return {
        loc: `${cleanOrigin}/blogs/${encodeURIComponent(post.slug)}`,
        lastmod,
        changefreq: 'monthly',
        priority: '0.7',
      };
    });

    const escapeXml = (str: string) =>
      str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');

    const lines = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...staticUrls.map(
        (u) =>
          `  <url>\n    <loc>${escapeXml(u.loc)}</loc>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
      ),
      ...blogUrls.map(
        (u) =>
          `  <url>\n    <loc>${escapeXml(u.loc)}</loc>\n    <lastmod>${escapeXml(u.lastmod)}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
      ),
      '</urlset>',
    ];

    return lines.join('\n');
  }
}

export const blogService = new BlogService();
