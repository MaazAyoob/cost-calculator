import { getApiUrl } from '../config/api';

export type BlogStatus = 'DRAFT' | 'PUBLISHED';

export interface BlogPost {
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
  status: BlogStatus;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BlogAdminStats {
  total: number;
  published: number;
  drafts: number;
  recentlyUpdated: number;
}

export interface PublicBlogListResponse {
  posts: BlogPost[];
  featuredPost: BlogPost | null;
  categories: string[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface BlogMutationPayload {
  title: string;
  slug?: string;
  excerpt: string;
  contentHtml: string;
  featuredImageUrl?: string | null;
  category: string;
  author: string;
  seoTitle?: string | null;
  metaDescription?: string | null;
  status?: BlogStatus;
}

async function parseJsonResponse<T>(res: Response): Promise<T> {
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.success === false) {
    throw new Error(json.error || json.message || `Request failed (${res.status})`);
  }
  return json.data as T;
}

export async function fetchPublicBlogs(params?: {
  category?: string;
  search?: string;
  page?: number;
  limit?: number;
}): Promise<PublicBlogListResponse> {
  const query = new URLSearchParams();
  if (params?.category && params.category !== 'ALL') query.set('category', params.category);
  if (params?.search) query.set('search', params.search);
  if (params?.page) query.set('page', String(params.page));
  if (params?.limit) query.set('limit', String(params.limit));

  const suffix = query.toString() ? `?${query.toString()}` : '';
  const res = await fetch(getApiUrl(`/api/v1/blogs${suffix}`));
  return parseJsonResponse<PublicBlogListResponse>(res);
}

export async function fetchPublicBlogBySlug(
  slug: string
): Promise<{ post: BlogPost; relatedPosts: BlogPost[] }> {
  const res = await fetch(getApiUrl(`/api/v1/blogs/${encodeURIComponent(slug)}`));
  return parseJsonResponse<{ post: BlogPost; relatedPosts: BlogPost[] }>(res);
}

export async function fetchAdminBlogs(
  token: string,
  params?: { status?: string; search?: string }
): Promise<{ posts: BlogPost[]; stats: BlogAdminStats }> {
  const query = new URLSearchParams();
  if (params?.status && params.status !== 'ALL') query.set('status', params.status);
  if (params?.search) query.set('search', params.search);
  const suffix = query.toString() ? `?${query.toString()}` : '';

  const res = await fetch(getApiUrl(`/api/v1/admin/blogs${suffix}`), {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return parseJsonResponse<{ posts: BlogPost[]; stats: BlogAdminStats }>(res);
}

export async function createAdminBlog(
  token: string,
  payload: BlogMutationPayload
): Promise<BlogPost> {
  const res = await fetch(getApiUrl('/api/v1/admin/blogs'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  return parseJsonResponse<BlogPost>(res);
}

export async function updateAdminBlog(
  token: string,
  id: string,
  payload: Partial<BlogMutationPayload>
): Promise<BlogPost> {
  const res = await fetch(getApiUrl(`/api/v1/admin/blogs/${encodeURIComponent(id)}`), {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  return parseJsonResponse<BlogPost>(res);
}

export async function publishAdminBlog(token: string, id: string): Promise<BlogPost> {
  const res = await fetch(getApiUrl(`/api/v1/admin/blogs/${encodeURIComponent(id)}/publish`), {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return parseJsonResponse<BlogPost>(res);
}

export async function unpublishAdminBlog(token: string, id: string): Promise<BlogPost> {
  const res = await fetch(getApiUrl(`/api/v1/admin/blogs/${encodeURIComponent(id)}/unpublish`), {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return parseJsonResponse<BlogPost>(res);
}

export async function deleteAdminBlog(token: string, id: string): Promise<void> {
  const res = await fetch(getApiUrl(`/api/v1/admin/blogs/${encodeURIComponent(id)}`), {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  await parseJsonResponse<unknown>(res);
}

export async function uploadAdminBlogImage(
  token: string,
  imageData: string,
  fileName: string
): Promise<{ url: string; filename: string; mimeType: string; sizeBytes: number; provider: string }> {
  const res = await fetch(getApiUrl('/api/v1/admin/blogs/upload-image'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ imageData, fileName }),
  });
  return parseJsonResponse(res);
}
