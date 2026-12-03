import { Router } from 'express';
import {
  getPublicBlogs,
  getPublicBlogBySlug,
  getDynamicSitemap,
  getAdminBlogs,
  getAdminBlogById,
  createAdminBlog,
  updateAdminBlog,
  publishAdminBlog,
  unpublishAdminBlog,
  deleteAdminBlog,
  uploadAdminBlogImage,
} from '../controllers/blog.controller';
import { authenticateToken, requireAdmin } from '../middlewares/auth.middleware';

// ── Public Blog Router (Mounted at /api/v1/blogs) ──
export const blogPublicRouter = Router();

blogPublicRouter.get('/sitemap.xml', getDynamicSitemap);
blogPublicRouter.get('/', getPublicBlogs);
blogPublicRouter.get('/:slug', getPublicBlogBySlug);

// ── Admin Blog Router (Mounted at /api/v1/admin/blogs) ──
export const blogAdminRouter = Router();

// Enforce Admin RBAC on all admin blog management & image upload endpoints
blogAdminRouter.use(authenticateToken as any);
blogAdminRouter.use(requireAdmin as any);

blogAdminRouter.get('/', getAdminBlogs as any);
blogAdminRouter.get('/:id', getAdminBlogById as any);
blogAdminRouter.post('/', createAdminBlog as any);
blogAdminRouter.put('/:id', updateAdminBlog as any);
blogAdminRouter.patch('/:id/publish', publishAdminBlog as any);
blogAdminRouter.patch('/:id/unpublish', unpublishAdminBlog as any);
blogAdminRouter.delete('/:id', deleteAdminBlog as any);
blogAdminRouter.post('/upload-image', uploadAdminBlogImage as any);

export default blogPublicRouter;
