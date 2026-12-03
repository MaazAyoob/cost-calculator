// @vitest-environment node
import { describe, it, expect, beforeEach } from 'vitest';
import { EventEmitter } from 'node:events';
import { PassThrough } from 'node:stream';
import fs from 'node:fs';
import path from 'node:path';
import jwt from 'jsonwebtoken';
import app from '../../../server/src/index';
import { blogService } from '../../../server/src/services/blog.service';
import { sanitizeBlogHtml, slugifyBlogTitle } from '../../../server/src/utils/htmlSanitizer';
import { ENV } from '../../../server/src/config/env';
import { buildArticleJsonLd } from '../../components/common/SEO';
import { sanitizeArticleHtml } from '../../features/blog/blogSanitizer';

const adminToken = jwt.sign(
  { userId: 'admin_test_01', email: 'admin@hutty.in', role: 'ADMIN' },
  ENV.JWT_SECRET,
  { expiresIn: '1h' }
);

const customerToken = jwt.sign(
  { userId: 'cust_test_01', email: 'customer@hutty.in', role: 'CUSTOMER' },
  ENV.JWT_SECRET,
  { expiresIn: '1h' }
);

/**
 * In-process Express dispatcher that exercises the full Express app
 * (middleware, auth guards, routers, controllers) without opening a TCP socket.
 */
async function apiRequest(
  method: string,
  urlPath: string,
  options?: { token?: string; body?: any }
): Promise<{ status: number; json: any; text: string }> {
  return new Promise((resolve, reject) => {
    const bodyString = options?.body !== undefined ? JSON.stringify(options.body) : '';
    const bodyBuf = Buffer.from(bodyString, 'utf8');

    const headers: Record<string, string> = {
      host: 'hutty.in',
    };
    if (options?.token) {
      headers.authorization = `Bearer ${options.token}`;
    }
    if (options?.body !== undefined) {
      headers['content-type'] = 'application/json';
      headers['content-length'] = String(bodyBuf.length);
    }

    const req: any = new PassThrough();
    req.method = method;
    req.url = urlPath;
    req.originalUrl = urlPath;
    req.headers = headers;
    req.connection = { remoteAddress: '127.0.0.1' };
    req.socket = { remoteAddress: '127.0.0.1' };
    req.protocol = 'https';
    req.get = (name: string) => headers[name.toLowerCase()];
    req.body = options?.body !== undefined ? options.body : {};
    req._body = true;

    const chunks: Buffer[] = [];
    const resHeaders: Record<string, any> = {};

    const res: any = new EventEmitter();
    res.statusCode = 200;
    res.headersSent = false;
    res.locals = {};
    res.setHeader = (k: string, v: any) => {
      resHeaders[k.toLowerCase()] = v;
    };
    res.getHeader = (k: string) => resHeaders[k.toLowerCase()];
    res.removeHeader = (k: string) => {
      delete resHeaders[k.toLowerCase()];
    };
    res.writeHead = (code: number, hdrs?: Record<string, any>) => {
      res.statusCode = code;
      if (hdrs) {
        for (const [k, v] of Object.entries(hdrs)) {
          resHeaders[k.toLowerCase()] = v;
        }
      }
      return res;
    };
    res.write = (chunk: any) => {
      if (chunk !== undefined && chunk !== null) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
      }
      return true;
    };
    res.end = (chunk?: any) => {
      if (chunk !== undefined && chunk !== null) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
      }
      res.headersSent = true;
      const text = Buffer.concat(chunks).toString('utf8');
      let json: any = null;
      try {
        json = JSON.parse(text);
      } catch {
        json = null;
      }
      res.emit('finish');
      resolve({ status: res.statusCode, json, text });
    };
    res.status = (code: number) => {
      res.statusCode = code;
      return res;
    };
    res.type = (contentType: string) => {
      res.setHeader('Content-Type', contentType);
      return res;
    };
    res.json = (payload: any) => {
      if (!res.getHeader('content-type')) {
        res.setHeader('Content-Type', 'application/json');
      }
      return res.end(JSON.stringify(payload));
    };
    res.send = (payload: any) => {
      if (typeof payload === 'object' && !Buffer.isBuffer(payload)) {
        return res.json(payload);
      }
      return res.end(payload);
    };

    (app as any)(req, res, (err: any) => {
      if (err) reject(err);
      else resolve({ status: 404, json: null, text: 'Not Found' });
    });
  });
}

describe('Hutty 3.2 Blog System — End-to-End Verification', () => {
  beforeEach(() => {
    blogService.clearAllForTesting();
    blogService.seedDefaults();
  });

  it('1. Public navigation & routing integrate Blog across desktop header, mobile nav, footer, and router', () => {
    const headerSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/components/layout/WebsiteHeader.tsx'),
      'utf8'
    );
    const footerSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/components/layout/WebsiteFooter.tsx'),
      'utf8'
    );
    const routerSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/app/router.tsx'),
      'utf8'
    );

    // Desktop & mobile header links
    expect(headerSrc.match(/handleNav\('\/blogs'\)/g)?.length).toBeGreaterThanOrEqual(2);
    expect(headerSrc).toContain('>Blog<');

    // Footer link
    expect(footerSrc).toContain("navigate('/blogs')");

    // Public routes
    expect(routerSrc).toContain("path: 'blogs'");
    expect(routerSrc).toContain("path: 'blogs/:slug'");
  });

  it('2. /blogs API lists published posts and supports empty-state cleanly when 0 published posts exist', async () => {
    const res = await apiRequest('GET', '/api/v1/blogs');
    expect(res.status).toBe(200);
    expect(res.json.success).toBe(true);
    expect(res.json.data.posts.length).toBe(3);
    expect(res.json.data.featuredPost).toBeTruthy();

    // Empty state verification when no published posts exist
    blogService.clearAllForTesting();
    const emptyRes = await apiRequest('GET', '/api/v1/blogs');
    expect(emptyRes.status).toBe(200);
    expect(emptyRes.json.data.posts).toEqual([]);
    expect(emptyRes.json.data.featuredPost).toBeNull();
  });

  it('3. Draft articles never appear publicly on list, :slug, or sitemap.xml', async () => {
    const draftRes = await apiRequest('POST', '/api/v1/admin/blogs', {
      token: adminToken,
      body: {
        title: 'Secret Pre-Release Structural Checklist',
        slug: 'secret-draft-checklist',
        excerpt: 'Internal editorial draft article that must remain completely private.',
        contentHtml: '<h2>Draft Section</h2><p>Internal notes only.</p>',
        category: 'Site & Bye-Laws',
        author: 'Hutty Engineering Desk',
        status: 'DRAFT',
      },
    });
    expect(draftRes.status).toBe(201);
    expect(draftRes.json.data.status).toBe('DRAFT');

    // Absent from public blog listing
    const publicList = await apiRequest('GET', '/api/v1/blogs');
    expect(publicList.status).toBe(200);
    const slugs = publicList.json.data.posts.map((p: any) => p.slug);
    expect(slugs).not.toContain('secret-draft-checklist');

    // Strictly 404 on /api/v1/blogs/:slug
    const directDraft = await apiRequest('GET', '/api/v1/blogs/secret-draft-checklist');
    expect(directDraft.status).toBe(404);
    expect(directDraft.json.success).toBe(false);

    // Strictly absent from XML sitemap
    const sitemapRes = await apiRequest('GET', '/sitemap.xml');
    expect(sitemapRes.status).toBe(200);
    expect(sitemapRes.text).not.toContain('secret-draft-checklist');
    expect(sitemapRes.text).toContain('https://hutty.in/blogs');
  });

  it('4. Admin can create, edit, publish, unpublish, and delete articles with immediate public sync', async () => {
    // Create draft
    const created = await apiRequest('POST', '/api/v1/admin/blogs', {
      token: adminToken,
      body: {
        title: 'Waterproofing Terrace & Wet Areas Guide',
        excerpt: 'Essential crystalline vs elastomeric membranes for Bangalore homes.',
        contentHtml: '<h2>Terrace Protection</h2><p>Apply two coats before screeding.</p>',
        category: 'Materials & Finishes',
        author: 'Ar. Ramesh Nambiar',
        status: 'DRAFT',
      },
    });
    expect(created.status).toBe(201);
    const articleId = created.json.data.id;
    const articleSlug = created.json.data.slug;
    expect(articleSlug).toBe('waterproofing-terrace-wet-areas-guide');

    // Publish
    const published = await apiRequest('PATCH', `/api/v1/admin/blogs/${articleId}/publish`, {
      token: adminToken,
    });
    expect(published.status).toBe(200);
    expect(published.json.data.status).toBe('PUBLISHED');

    // Visible publicly at /api/v1/blogs/:slug and /sitemap.xml
    const publicArticle = await apiRequest('GET', `/api/v1/blogs/${articleSlug}`);
    expect(publicArticle.status).toBe(200);
    expect(publicArticle.json.data.post.title).toContain('Waterproofing Terrace');
    expect(Array.isArray(publicArticle.json.data.relatedPosts)).toBe(true);

    const sitemapPublished = await apiRequest('GET', '/sitemap.xml');
    expect(sitemapPublished.text).toContain(`/blogs/${articleSlug}`);

    // Edit published article
    const updated = await apiRequest('PUT', `/api/v1/admin/blogs/${articleId}`, {
      token: adminToken,
      body: {
        title: 'Waterproofing Terrace & Bathroom Wet Zones',
      },
    });
    expect(updated.status).toBe(200);
    expect(updated.json.data.title).toBe('Waterproofing Terrace & Bathroom Wet Zones');

    // Unpublish removes immediately from public visibility
    const unpublished = await apiRequest('PATCH', `/api/v1/admin/blogs/${articleId}/unpublish`, {
      token: adminToken,
    });
    expect(unpublished.status).toBe(200);
    expect(unpublished.json.data.status).toBe('DRAFT');

    const afterUnpublish = await apiRequest('GET', `/api/v1/blogs/${articleSlug}`);
    expect(afterUnpublish.status).toBe(404);

    // Delete permanently
    const deleted = await apiRequest('DELETE', `/api/v1/admin/blogs/${articleId}`, {
      token: adminToken,
    });
    expect(deleted.status).toBe(200);

    const adminListAfterDelete = await apiRequest('GET', '/api/v1/admin/blogs', {
      token: adminToken,
    });
    expect(adminListAfterDelete.json.data.posts.some((p: any) => p.id === articleId)).toBe(false);
  });

  it('5. Image upload reuses storageService validation: accepts valid PNG and rejects spoofed executables', async () => {
    const validPngBase64 =
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

    const okUpload = await apiRequest('POST', '/api/v1/admin/blogs/upload-image', {
      token: adminToken,
      body: {
        imageData: validPngBase64,
        fileName: 'site-elevation-cover.png',
      },
    });
    expect(okUpload.status).toBe(201);
    expect(okUpload.json.success).toBe(true);
    expect(okUpload.json.data.url).toMatch(/^\/uploads\/.+\.png$/);
    expect(okUpload.json.data.mimeType).toBe('image/png');

    // Clean up test file created on disk
    const uploadedPath = path.resolve(process.cwd(), okUpload.json.data.url.replace(/^\//, ''));
    if (fs.existsSync(uploadedPath)) {
      fs.unlinkSync(uploadedPath);
    }

    // Reject spoofed EXE disguised as image or non-image MIME
    const spoofedExe = await apiRequest('POST', '/api/v1/admin/blogs/upload-image', {
      token: adminToken,
      body: {
        imageData: 'data:application/x-msdownload;base64,TVqQAAMAAAAEAAAA',
        fileName: 'payload.exe',
      },
    });
    expect(spoofedExe.status).toBe(400);
    expect(spoofedExe.json.success).toBe(false);

    // Reject PNG MIME whose bytes do NOT match PNG magic signature
    const mismatchedMagic = await apiRequest('POST', '/api/v1/admin/blogs/upload-image', {
      token: adminToken,
      body: {
        imageData: 'data:image/png;base64,TVqQAAMAAAAEAAAA',
        fileName: 'fake-image.png',
      },
    });
    expect(mismatchedMagic.status).toBe(400);
    expect(mismatchedMagic.json.error).toContain('do not match the reported MIME type');
  });

  it('6. Unauthorized callers and non-admin customer tokens are rejected on admin blog endpoints', async () => {
    const noAuthList = await apiRequest('GET', '/api/v1/admin/blogs');
    expect(noAuthList.status).toBe(401);

    const noAuthCreate = await apiRequest('POST', '/api/v1/admin/blogs', {
      body: { title: 'Hacked', excerpt: 'Unauthenticated attempt', contentHtml: '<p>x</p>' },
    });
    expect(noAuthCreate.status).toBe(401);

    const customerCreate = await apiRequest('POST', '/api/v1/admin/blogs', {
      token: customerToken,
      body: { title: 'Customer Post', excerpt: 'Should be rejected', contentHtml: '<p>x</p>' },
    });
    expect(customerCreate.status).toBe(403);

    const customerUpload = await apiRequest('POST', '/api/v1/admin/blogs/upload-image', {
      token: customerToken,
      body: { imageData: 'data:image/png;base64,AAA=', fileName: 'test.png' },
    });
    expect(customerUpload.status).toBe(403);
  });

  it('7. XSS scripts, event handlers, and javascript: URIs are stripped while preserving clean editorial HTML', async () => {
    const dirtyHtml = `
      <h2>Safe Architectural Heading</h2>
      <p>Clean guidance paragraph with <strong>bold terms</strong>.</p>
      <script>alert('xss')</script>
      <img src="/uploads/sample.png" onerror="alert('img-xss')" alt="Plan" />
      <a href="javascript:alert(1)">Bad Link</a>
      <a href="https://hutty.in/calculator" target="_blank">Calculator Link</a>
      <iframe src="https://evil.example"></iframe>
    `;

    const serverClean = sanitizeBlogHtml(dirtyHtml);
    const clientClean = sanitizeArticleHtml(dirtyHtml);

    for (const cleaned of [serverClean, clientClean]) {
      expect(cleaned).not.toContain('<script');
      expect(cleaned).not.toContain('alert(');
      expect(cleaned).not.toContain('onerror');
      expect(cleaned).not.toContain('javascript:');
      expect(cleaned).not.toContain('<iframe');
      expect(cleaned).toContain('<h2>Safe Architectural Heading</h2>');
      expect(cleaned).toContain('<strong>bold terms</strong>');
      expect(cleaned).toContain('href="https://hutty.in/calculator"');
      expect(cleaned).toContain('rel="noopener noreferrer"');
    }

    const created = await apiRequest('POST', '/api/v1/admin/blogs', {
      token: adminToken,
      body: {
        title: 'Sanitized SEO Test Article',
        excerpt: 'Testing HTML XSS defense inside stored articles.',
        contentHtml: dirtyHtml,
        category: 'Cost Planning',
        author: 'Security Audit',
        status: 'PUBLISHED',
      },
    });
    expect(created.status).toBe(201);
    expect(created.json.data.contentHtml).not.toContain('<script');
    expect(created.json.data.contentHtml).not.toContain('onerror');
  });

  it('8. SEO helper generates valid Article JSON-LD structured data and clean slugs', () => {
    const slug = slugifyBlogTitle('BBMP 30×40 Setback Rules & Floor Area Ratio!');
    expect(slug).toBe('bbmp-30x40-setback-rules-floor-area-ratio');

    const jsonLd = buildArticleJsonLd({
      headline: 'BBMP Setback Rules Explained',
      description: 'Understand front and side margins on Bangalore plots.',
      image: '/images/blog-setbacks.svg',
      authorName: 'Ar. Ramesh Nambiar',
      datePublished: '2026-11-18T09:30:00.000Z',
      dateModified: '2026-11-19T09:30:00.000Z',
      url: 'https://hutty.in/blogs/bbmp-setback-rules',
      articleSection: 'Site & Bye-Laws',
    }) as any;

    expect(jsonLd['@type']).toBe('Article');
    expect(jsonLd.headline).toBe('BBMP Setback Rules Explained');
    expect(jsonLd.image[0]).toBe('https://hutty.in/images/blog-setbacks.svg');
    expect(jsonLd.mainEntityOfPage['@id']).toBe('https://hutty.in/blogs/bbmp-setback-rules');
    expect(jsonLd.author.name).toBe('Ar. Ramesh Nambiar');
  });
});
