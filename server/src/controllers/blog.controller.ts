import { Request, Response } from 'express';
import { blogService } from '../services/blog.service';
import { storageService } from '../services/storage.service';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';

// ==============================================================================
// PUBLIC BLOG CONTROLLERS
// ==============================================================================

export async function getPublicBlogs(req: Request, res: Response): Promise<void> {
  try {
    const { category, search, page, limit } = req.query as {
      category?: string;
      search?: string;
      page?: string;
      limit?: string;
    };

    const result = await blogService.getPublicBlogs({
      category,
      search,
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 9,
    });

    res.json({
      success: true,
      data: result,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve published blog articles',
      message: err.message,
    });
  }
}

export async function getPublicBlogBySlug(req: Request, res: Response): Promise<void> {
  try {
    const { slug } = req.params;
    const result = await blogService.getPublicBlogBySlug(slug);

    if (!result) {
      res.status(404).json({
        success: false,
        error: 'Blog article not found',
      });
      return;
    }

    res.json({
      success: true,
      data: result,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve blog article',
      message: err.message,
    });
  }
}

export async function getDynamicSitemap(req: Request, res: Response): Promise<void> {
  try {
    const configuredOrigin =
      process.env.SITE_ORIGIN ||
      (req.headers.host && !req.headers.host.includes('localhost')
        ? `${req.protocol}://${req.headers.host}`
        : 'https://hutty.in');

    const xml = await blogService.generateSitemapXml(configuredOrigin);
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.status(200).send(xml);
  } catch (err: any) {
    res.status(500).type('text/plain').send('Failed to generate sitemap');
  }
}

// ==============================================================================
// ADMIN BLOG CONTROLLERS (RBAC PROTECTED)
// ==============================================================================

export async function getAdminBlogs(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const { status, search } = req.query as { status?: string; search?: string };
    const result = await blogService.getAdminBlogs({ status, search });
    res.json({
      success: true,
      data: result,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: 'Failed to load blog articles',
      message: err.message,
    });
  }
}

export async function getAdminBlogById(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const post = await blogService.getAdminBlogById(id);
    if (!post) {
      res.status(404).json({
        success: false,
        error: 'Blog article not found',
      });
      return;
    }
    res.json({
      success: true,
      data: post,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: 'Failed to load blog article',
      message: err.message,
    });
  }
}

export async function createAdminBlog(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const created = await blogService.createBlog(req.body);
    res.status(201).json({
      success: true,
      message: created.status === 'PUBLISHED' ? 'Article published successfully' : 'Draft saved successfully',
      data: created,
    });
  } catch (err: any) {
    res.status(400).json({
      success: false,
      error: err.message || 'Failed to create blog article',
    });
  }
}

export async function updateAdminBlog(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const updated = await blogService.updateBlog(id, req.body);
    res.json({
      success: true,
      message: 'Article updated successfully',
      data: updated,
    });
  } catch (err: any) {
    const statusCode = /not found/i.test(err.message) ? 404 : 400;
    res.status(statusCode).json({
      success: false,
      error: err.message || 'Failed to update blog article',
    });
  }
}

export async function publishAdminBlog(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const updated = await blogService.publishBlog(id);
    res.json({
      success: true,
      message: 'Article published successfully',
      data: updated,
    });
  } catch (err: any) {
    const statusCode = /not found/i.test(err.message) ? 404 : 400;
    res.status(statusCode).json({
      success: false,
      error: err.message || 'Failed to publish blog article',
    });
  }
}

export async function unpublishAdminBlog(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const updated = await blogService.unpublishBlog(id);
    res.json({
      success: true,
      message: 'Article unpublished cleanly',
      data: updated,
    });
  } catch (err: any) {
    const statusCode = /not found/i.test(err.message) ? 404 : 400;
    res.status(statusCode).json({
      success: false,
      error: err.message || 'Failed to unpublish blog article',
    });
  }
}

export async function deleteAdminBlog(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    await blogService.deleteBlog(id);
    res.json({
      success: true,
      message: 'Article deleted successfully',
    });
  } catch (err: any) {
    const statusCode = /not found/i.test(err.message) ? 404 : 400;
    res.status(statusCode).json({
      success: false,
      error: err.message || 'Failed to delete blog article',
    });
  }
}

export async function uploadAdminBlogImage(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const { imageData, fileName } = req.body || {};
    if (!imageData || typeof imageData !== 'string') {
      res.status(400).json({
        success: false,
        error: 'imageData (base64 data URI) is required',
      });
      return;
    }

    const result = await storageService.saveBase64Image(imageData, fileName);
    res.status(201).json({
      success: true,
      message: 'Featured image uploaded successfully',
      data: result,
    });
  } catch (err: any) {
    res.status(400).json({
      success: false,
      error: err.message || 'Image upload validation failed',
    });
  }
}
