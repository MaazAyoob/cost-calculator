import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Clock,
  Edit3,
  ExternalLink,
  Eye,
  FileText,
  Globe,
  Image as ImageIcon,
  Plus,
  RefreshCw,
  Search,
  Send,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useAdminStore } from '../../../store/useAdminStore';
import {
  BlogAdminStats,
  BlogMutationPayload,
  BlogPost,
  BlogStatus,
  createAdminBlog,
  deleteAdminBlog,
  fetchAdminBlogs,
  publishAdminBlog,
  unpublishAdminBlog,
  updateAdminBlog,
  uploadAdminBlogImage,
} from '../../../api/blogApi';
import {
  formatBlogDate,
  sanitizeArticleHtml,
  slugifyBlogInput,
} from '../../blog/blogSanitizer';

const BLOG_CATEGORIES = [
  'Site & Bye-Laws',
  'Structural Engineering',
  'Cost Planning',
  'Materials & Finishes',
  'Homeowner Checklists',
];

const MAX_CLIENT_IMAGE_BYTES = 5 * 1024 * 1024; // Matches server storageService 5MB limit
const ALLOWED_CLIENT_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/svg+xml',
]);

interface EditorFormState {
  id: string | null;
  title: string;
  slug: string;
  slugManuallyEdited: boolean;
  excerpt: string;
  contentHtml: string;
  featuredImageUrl: string;
  category: string;
  author: string;
  seoTitle: string;
  metaDescription: string;
  status: BlogStatus;
}

const EMPTY_FORM: EditorFormState = {
  id: null,
  title: '',
  slug: '',
  slugManuallyEdited: false,
  excerpt: '',
  contentHtml: '<p>Start writing your architectural planning guide here...</p>',
  featuredImageUrl: '',
  category: 'Cost Planning',
  author: 'Hutty Editorial Team',
  seoTitle: '',
  metaDescription: '',
  status: 'DRAFT',
};

export const AdminBlogsSection: React.FC = () => {
  const { token } = useAdminStore();

  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [stats, setStats] = useState<BlogAdminStats>({
    total: 0,
    published: 0,
    drafts: 0,
    recentlyUpdated: 0,
  });
  const [statusFilter, setStatusFilter] = useState<'ALL' | BlogStatus>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isUploadingImage, setIsUploadingImage] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Editor & Preview Modal state
  const [isEditorOpen, setIsEditorOpen] = useState<boolean>(false);
  const [editorMode, setEditorMode] = useState<'WRITE' | 'PREVIEW'>('WRITE');
  const [form, setForm] = useState<EditorFormState>(EMPTY_FORM);
  const [previewPost, setPreviewPost] = useState<BlogPost | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BlogPost | null>(null);

  const editorTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3500);
  };

  const loadBlogs = useCallback(async () => {
    if (!token) return;
    try {
      setIsLoading(true);
      setError(null);
      const data = await fetchAdminBlogs(token, {
        status: statusFilter,
        search: searchQuery.trim() || undefined,
      });
      setPosts(data.posts);
      setStats(data.stats);
    } catch (err: any) {
      setError(err.message || 'Failed to load blog articles');
    } finally {
      setIsLoading(false);
    }
  }, [token, statusFilter, searchQuery]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadBlogs();
    }, 100);
    return () => window.clearTimeout(timer);
  }, [loadBlogs]);

  const openCreateEditor = () => {
    setForm(EMPTY_FORM);
    setEditorMode('WRITE');
    setError(null);
    setIsEditorOpen(true);
  };

  const openEditEditor = (post: BlogPost) => {
    setForm({
      id: post.id,
      title: post.title,
      slug: post.slug,
      slugManuallyEdited: true,
      excerpt: post.excerpt,
      contentHtml: post.contentHtml,
      featuredImageUrl: post.featuredImageUrl || '',
      category: post.category,
      author: post.author,
      seoTitle: post.seoTitle || '',
      metaDescription: post.metaDescription || '',
      status: post.status,
    });
    setEditorMode('WRITE');
    setError(null);
    setIsEditorOpen(true);
  };

  const handleTitleChange = (val: string) => {
    setForm((prev) => ({
      ...prev,
      title: val,
      slug: prev.slugManuallyEdited ? prev.slug : slugifyBlogInput(val),
    }));
  };

  const handleInsertSnippet = (before: string, after = '', placeholder = 'Text') => {
    const textarea = editorTextareaRef.current;
    if (!textarea) {
      setForm((prev) => ({
        ...prev,
        contentHtml: `${prev.contentHtml}\n${before}${placeholder}${after}`,
      }));
      return;
    }

    const start = textarea.selectionStart ?? form.contentHtml.length;
    const end = textarea.selectionEnd ?? form.contentHtml.length;
    const selected = form.contentHtml.slice(start, end) || placeholder;
    const updated =
      form.contentHtml.slice(0, start) +
      before +
      selected +
      after +
      form.contentHtml.slice(end);

    setForm((prev) => ({ ...prev, contentHtml: updated }));
    window.requestAnimationFrame(() => {
      textarea.focus();
      const cursor = start + before.length + selected.length + after.length;
      textarea.setSelectionRange(cursor, cursor);
    });
  };

  const handleImageFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !token) return;

    if (!ALLOWED_CLIENT_MIME_TYPES.has(file.type)) {
      setError('Unsupported image format. Please upload PNG, JPEG, WebP, or SVG.');
      return;
    }
    if (file.size > MAX_CLIENT_IMAGE_BYTES) {
      setError('Image exceeds the 5MB maximum file size limit.');
      return;
    }

    try {
      setIsUploadingImage(true);
      setError(null);
      const base64DataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read image file'));
        reader.readAsDataURL(file);
      });

      const uploaded = await uploadAdminBlogImage(token, base64DataUrl, file.name);
      setForm((prev) => ({ ...prev, featuredImageUrl: uploaded.url }));
      showToast(`Uploaded ${uploaded.filename}`);
    } catch (err: any) {
      setError(err.message || 'Image upload failed');
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleSaveArticle = async (targetStatus: BlogStatus) => {
    if (!token) return;
    setError(null);

    if (form.title.trim().length < 3) {
      setError('Title must be at least 3 characters.');
      return;
    }
    if (form.excerpt.trim().length < 10) {
      setError('Excerpt must be at least 10 characters.');
      return;
    }

    const payload: BlogMutationPayload = {
      title: form.title.trim(),
      slug: form.slug.trim() || slugifyBlogInput(form.title),
      excerpt: form.excerpt.trim(),
      contentHtml: form.contentHtml,
      featuredImageUrl: form.featuredImageUrl.trim() || null,
      category: form.category.trim() || 'Cost Planning',
      author: form.author.trim() || 'Hutty Editorial Team',
      seoTitle: form.seoTitle.trim() || null,
      metaDescription: form.metaDescription.trim() || null,
      status: targetStatus,
    };

    try {
      setIsSaving(true);
      if (form.id) {
        await updateAdminBlog(token, form.id, payload);
        showToast(
          targetStatus === 'PUBLISHED'
            ? 'Article updated and published'
            : 'Article saved as draft'
        );
      } else {
        await createAdminBlog(token, payload);
        showToast(
          targetStatus === 'PUBLISHED'
            ? 'New article published'
            : 'New draft article created'
        );
      }
      setIsEditorOpen(false);
      await loadBlogs();
    } catch (err: any) {
      setError(err.message || 'Failed to save article');
    } finally {
      setIsSaving(false);
    }
  };

  const handleTogglePublish = async (post: BlogPost) => {
    if (!token) return;
    try {
      setError(null);
      if (post.status === 'PUBLISHED') {
        await unpublishAdminBlog(token, post.id);
        showToast(`"${post.title}" moved to Draft`);
      } else {
        await publishAdminBlog(token, post.id);
        showToast(`"${post.title}" is now live at /blogs/${post.slug}`);
      }
      await loadBlogs();
    } catch (err: any) {
      setError(err.message || 'Failed to update publish status');
    }
  };

  const handleConfirmDelete = async () => {
    if (!token || !deleteTarget) return;
    try {
      setIsSaving(true);
      await deleteAdminBlog(token, deleteTarget.id);
      showToast(`Deleted "${deleteTarget.title}"`);
      setDeleteTarget(null);
      await loadBlogs();
    } catch (err: any) {
      setError(err.message || 'Failed to delete article');
    } finally {
      setIsSaving(false);
    }
  };

  const sanitizedEditorPreview = useMemo(
    () => sanitizeArticleHtml(form.contentHtml),
    [form.contentHtml]
  );

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="bg-white rounded-3xl border border-[#E5E7EB] p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#F28C28]">
            Editorial CMS // Public Journal
          </span>
          <h2 className="text-xl font-bold font-heading text-[#18211E] mt-1">
            Blog &amp; Architectural Guides Management
          </h2>
          <p className="text-xs text-[#66716B] mt-0.5">
            Draft, preview, upload featured imagery, and publish articles directly to <code className="px-1 py-0.5 bg-slate-100 rounded">/blogs</code> and <code className="px-1 py-0.5 bg-slate-100 rounded">/sitemap.xml</code>.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <a
            href="/blogs"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E5E7EB] hover:border-[#1B3D34] text-xs font-semibold text-[#1B3D34] transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            View Public Blog
          </a>
          <button
            type="button"
            onClick={openCreateEditor}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1B3D34] hover:bg-[#132C25] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            New Article
          </button>
        </div>
      </div>

      {/* Dashboard Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-[#E5E7EB] p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-[#707873]">
            <span>Total Articles</span>
            <BookOpen className="w-4 h-4 text-[#1B3D34]" />
          </div>
          <div className="text-2xl font-bold font-heading text-[#18211E] mt-1">
            {stats.total}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E5E7EB] p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-[#707873]">
            <span>Published Live</span>
            <Globe className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold font-heading text-emerald-700 mt-1">
            {stats.published}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E5E7EB] p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-[#707873]">
            <span>Drafts</span>
            <FileText className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-bold font-heading text-amber-700 mt-1">
            {stats.drafts}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E5E7EB] p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-[#707873]">
            <span>Updated (7 Days)</span>
            <Clock className="w-4 h-4 text-[#F28C28]" />
          </div>
          <div className="text-2xl font-bold font-heading text-[#18211E] mt-1">
            {stats.recentlyUpdated}
          </div>
        </div>
      </div>

      {/* Feedback Alerts */}
      {toast && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>{toast}</span>
        </div>
      )}
      {error && !isEditorOpen && (
        <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 text-red-500" />
          <span>{error}</span>
        </div>
      )}

      {/* Articles Filter & Table Card */}
      <div className="bg-white rounded-3xl border border-[#E5E7EB] shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-[#E5E7EB] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            {(['ALL', 'PUBLISHED', 'DRAFT'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  statusFilter === status
                    ? 'bg-[#1B3D34] text-white'
                    : 'bg-slate-100 text-[#4A5550] hover:bg-slate-200'
                }`}
              >
                {status === 'ALL' ? 'All Articles' : status === 'PUBLISHED' ? 'Published' : 'Drafts'}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by title, slug, author..."
                className="w-full pl-8 pr-3 py-1.5 text-xs border border-[#E5E7EB] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#1B3D34]"
              />
            </div>
            <button
              type="button"
              onClick={loadBlogs}
              className="p-2 rounded-xl border border-[#E5E7EB] hover:bg-slate-50 text-slate-600 cursor-pointer"
              title="Refresh"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/80 border-b border-[#E5E7EB] text-[10px] uppercase tracking-wider text-[#707873] font-bold">
                <th className="py-3 px-4">Article</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Updated</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F1EE]">
              {isLoading && (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-[#707873]">
                    Loading articles...
                  </td>
                </tr>
              )}
              {!isLoading && posts.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-[#707873]">
                    No articles match the current filter. Click <strong>New Article</strong> to start writing.
                  </td>
                </tr>
              )}
              {!isLoading &&
                posts.map((post) => (
                  <tr key={post.id} className="hover:bg-[#F8F8F6]/60 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-14 h-10 rounded-lg bg-[#E8EFE9] border border-[#CBD5CB]/60 overflow-hidden shrink-0 flex items-center justify-center">
                          {post.featuredImageUrl ? (
                            <img
                              src={post.featuredImageUrl}
                              alt=""
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <ImageIcon className="w-4 h-4 text-[#1B3D34]/40" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="font-bold text-[#18211E] truncate max-w-xs sm:max-w-md">
                            {post.title}
                          </div>
                          <div className="text-[11px] font-mono text-[#707873] truncate max-w-xs">
                            /blogs/{post.slug} · {post.author}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2.5 py-1 rounded-full bg-[#E8EFE9] text-[#183B32] font-semibold text-[11px]">
                        {post.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          post.status === 'PUBLISHED'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            post.status === 'PUBLISHED' ? 'bg-emerald-500' : 'bg-amber-500'
                          }`}
                        />
                        {post.status === 'PUBLISHED' ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-[#66716B] whitespace-nowrap">
                      {formatBlogDate(post.updatedAt)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setPreviewPost(post)}
                          className="p-1.5 rounded-lg border border-[#E5E7EB] hover:bg-slate-50 text-slate-600 cursor-pointer"
                          title="Preview Article"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditEditor(post)}
                          className="p-1.5 rounded-lg border border-[#E5E7EB] hover:bg-slate-50 text-[#1B3D34] cursor-pointer"
                          title="Edit Article"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleTogglePublish(post)}
                          className={`px-2.5 py-1.5 rounded-lg font-bold text-[11px] cursor-pointer transition-colors ${
                            post.status === 'PUBLISHED'
                              ? 'bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100'
                              : 'bg-emerald-700 text-white hover:bg-emerald-800'
                          }`}
                        >
                          {post.status === 'PUBLISHED' ? 'Unpublish' : 'Publish'}
                        </button>
                        {post.status === 'PUBLISHED' && (
                          <a
                            href={`/blogs/${post.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-lg border border-[#E5E7EB] hover:bg-slate-50 text-slate-600"
                            title="Open Public URL"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(post)}
                          className="p-1.5 rounded-lg border border-red-200 hover:bg-red-50 text-red-600 cursor-pointer"
                          title="Delete Article"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── MODAL: CREATE / EDIT BLOG ARTICLE ── */}
      {isEditorOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="bg-white rounded-3xl border border-[#E5E7EB] max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden my-auto">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-[#E5E7EB] flex items-center justify-between bg-[#F8F8F6]">
              <div>
                <h3 className="text-base font-bold font-heading text-[#18211E]">
                  {form.id ? 'Edit Blog Article' : 'Create New Blog Article'}
                </h3>
                <p className="text-[11px] text-[#707873]">
                  Rich HTML content is automatically sanitized server-side and indexed in sitemap when published.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsEditorOpen(false)}
                className="p-1.5 rounded-xl text-slate-500 hover:bg-white hover:text-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-5 text-xs flex-1">
              {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 flex items-center gap-2 font-medium">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-red-500" />
                  <span>{error}</span>
                </div>
              )}

              {/* Title + Slug */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Article Title *</label>
                  <input
                    type="text"
                    value={form.title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    placeholder="e.g. How to Calculate Ground Coverage Under BBMP Rules"
                    className="w-full px-3 py-2 border border-[#CBD5CB] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B3D34]"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-bold text-slate-700">URL Slug *</label>
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          slug: slugifyBlogInput(prev.title),
                          slugManuallyEdited: false,
                        }))
                      }
                      className="text-[10px] font-bold text-[#1B3D34] hover:underline cursor-pointer"
                    >
                      Sync from title
                    </button>
                  </div>
                  <div className="flex items-center border border-[#CBD5CB] rounded-xl overflow-hidden bg-slate-50">
                    <span className="px-2.5 text-[11px] font-mono text-slate-500 border-r border-[#CBD5CB]">
                      /blogs/
                    </span>
                    <input
                      type="text"
                      value={form.slug}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          slug: slugifyBlogInput(e.target.value),
                          slugManuallyEdited: true,
                        }))
                      }
                      placeholder="bbmp-ground-coverage-guide"
                      className="w-full px-2.5 py-2 bg-white font-mono text-[11px] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Category, Author, Featured Image */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Category *</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
                    className="w-full px-3 py-2 border border-[#CBD5CB] rounded-xl bg-white focus:outline-none"
                  >
                    {BLOG_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Author *</label>
                  <input
                    type="text"
                    value={form.author}
                    onChange={(e) => setForm((prev) => ({ ...prev, author: e.target.value }))}
                    placeholder="Hutty Editorial Team"
                    className="w-full px-3 py-2 border border-[#CBD5CB] rounded-xl focus:outline-none"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Featured Image</label>
                  <div className="flex items-center gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/svg+xml"
                      onChange={handleImageFileSelect}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={isUploadingImage}
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#E8EFE9] hover:bg-[#DCE7DE] text-[#183B32] font-bold cursor-pointer shrink-0 disabled:opacity-60"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      {isUploadingImage ? 'Uploading...' : 'Upload'}
                    </button>
                    <input
                      type="text"
                      value={form.featuredImageUrl}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, featuredImageUrl: e.target.value }))
                      }
                      placeholder="/uploads/... or URL"
                      className="w-full px-2.5 py-2 border border-[#CBD5CB] rounded-xl font-mono text-[11px] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {form.featuredImageUrl && (
                <div className="flex items-center gap-4 p-3 rounded-2xl bg-[#F8F8F6] border border-[#E5E7EB]">
                  <img
                    src={form.featuredImageUrl}
                    alt="Featured preview"
                    className="w-28 h-16 object-cover rounded-xl border border-[#E5E7EB] bg-white"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-[#18211E]">Featured Image Preview</div>
                    <div className="font-mono text-[11px] text-[#707873] truncate">
                      {form.featuredImageUrl}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, featuredImageUrl: '' }))}
                    className="text-[11px] font-bold text-red-600 hover:underline cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              )}

              {/* Excerpt */}
              <div>
                <label className="font-bold text-slate-700 block mb-1">Short Excerpt *</label>
                <textarea
                  rows={2}
                  value={form.excerpt}
                  onChange={(e) => setForm((prev) => ({ ...prev, excerpt: e.target.value }))}
                  placeholder="Concise 1–2 sentence editorial summary shown on blog listing cards..."
                  className="w-full px-3 py-2 border border-[#CBD5CB] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B3D34]"
                />
              </div>

              {/* Rich Text Content Editor with Write / Preview Toggle */}
              <div className="border border-[#CBD5CB] rounded-2xl overflow-hidden">
                <div className="bg-slate-50 px-3 py-2 border-b border-[#CBD5CB] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1 flex-wrap">
                    <button
                      type="button"
                      onClick={() => handleInsertSnippet('<h2>', '</h2>', 'Section Heading')}
                      className="px-2 py-1 rounded bg-white border border-[#E5E7EB] font-bold hover:bg-slate-100 cursor-pointer"
                    >
                      H2
                    </button>
                    <button
                      type="button"
                      onClick={() => handleInsertSnippet('<h3>', '</h3>', 'Subsection')}
                      className="px-2 py-1 rounded bg-white border border-[#E5E7EB] font-bold hover:bg-slate-100 cursor-pointer"
                    >
                      H3
                    </button>
                    <button
                      type="button"
                      onClick={() => handleInsertSnippet('<p>', '</p>', 'Paragraph')}
                      className="px-2 py-1 rounded bg-white border border-[#E5E7EB] hover:bg-slate-100 cursor-pointer"
                    >
                      P
                    </button>
                    <button
                      type="button"
                      onClick={() => handleInsertSnippet('<strong>', '</strong>', 'Bold text')}
                      className="px-2 py-1 rounded bg-white border border-[#E5E7EB] font-bold hover:bg-slate-100 cursor-pointer"
                    >
                      B
                    </button>
                    <button
                      type="button"
                      onClick={() => handleInsertSnippet('<em>', '</em>', 'Italic text')}
                      className="px-2 py-1 rounded bg-white border border-[#E5E7EB] italic hover:bg-slate-100 cursor-pointer"
                    >
                      I
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleInsertSnippet('<ul>\n  <li>', '</li>\n</ul>', 'Key point')
                      }
                      className="px-2 py-1 rounded bg-white border border-[#E5E7EB] hover:bg-slate-100 cursor-pointer"
                    >
                      Bullets
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleInsertSnippet('<ol>\n  <li>', '</li>\n</ol>', 'Step item')
                      }
                      className="px-2 py-1 rounded bg-white border border-[#E5E7EB] hover:bg-slate-100 cursor-pointer"
                    >
                      Numbered
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleInsertSnippet('<blockquote><p>', '</p></blockquote>', 'Engineering note')
                      }
                      className="px-2 py-1 rounded bg-white border border-[#E5E7EB] hover:bg-slate-100 cursor-pointer"
                    >
                      Quote
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleInsertSnippet('<a href="/calculator">', '</a>', 'Try the Hutty Calculator')
                      }
                      className="px-2 py-1 rounded bg-white border border-[#E5E7EB] hover:bg-slate-100 cursor-pointer"
                    >
                      Link
                    </button>
                  </div>

                  <div className="flex items-center bg-white border border-[#E5E7EB] rounded-lg p-0.5">
                    <button
                      type="button"
                      onClick={() => setEditorMode('WRITE')}
                      className={`px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer ${
                        editorMode === 'WRITE' ? 'bg-[#1B3D34] text-white' : 'text-slate-600'
                      }`}
                    >
                      Editor
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditorMode('PREVIEW')}
                      className={`px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer ${
                        editorMode === 'PREVIEW' ? 'bg-[#1B3D34] text-white' : 'text-slate-600'
                      }`}
                    >
                      Live Preview
                    </button>
                  </div>
                </div>

                {editorMode === 'WRITE' ? (
                  <textarea
                    ref={editorTextareaRef}
                    rows={10}
                    value={form.contentHtml}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, contentHtml: e.target.value }))
                    }
                    className="w-full p-4 font-mono text-xs leading-relaxed focus:outline-none bg-white"
                  />
                ) : (
                  <div className="p-5 bg-white min-h-[220px] max-h-[340px] overflow-y-auto space-y-3 text-sm text-[#26322D] [&_h2]:text-xl [&_h2]:font-bold [&_h3]:text-lg [&_h3]:font-bold [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_blockquote]:border-l-4 [&_blockquote]:border-[#F28C28] [&_blockquote]:pl-4 [&_blockquote]:italic">
                    <div dangerouslySetInnerHTML={{ __html: sanitizedEditorPreview }} />
                  </div>
                )}
              </div>

              {/* SEO Metadata */}
              <div className="p-4 rounded-2xl bg-[#F8F8F6] border border-[#E5E7EB] space-y-3">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#1B3D34] uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5 text-[#F28C28]" />
                  Search &amp; Social Metadata (Optional Overrides)
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      SEO Title ({(form.seoTitle || form.title).length}/65 chars)
                    </label>
                    <input
                      type="text"
                      value={form.seoTitle}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, seoTitle: e.target.value }))
                      }
                      placeholder={`${form.title || 'Article Title'} | Hutty`}
                      className="w-full px-3 py-2 bg-white border border-[#CBD5CB] rounded-xl focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      Meta Description ({(form.metaDescription || form.excerpt).length}/160 chars)
                    </label>
                    <input
                      type="text"
                      value={form.metaDescription}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, metaDescription: e.target.value }))
                      }
                      placeholder={form.excerpt || 'Search snippet description...'}
                      className="w-full px-3 py-2 bg-white border border-[#CBD5CB] rounded-xl focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-[#E5E7EB] bg-[#F8F8F6] flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setIsEditorOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-white cursor-pointer"
              >
                Cancel
              </button>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => handleSaveArticle('DRAFT')}
                  className="px-4 py-2 rounded-xl border border-[#CBD5CB] bg-white hover:bg-slate-50 text-[#18211E] text-xs font-bold cursor-pointer disabled:opacity-60"
                >
                  Save as Draft
                </button>
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => handleSaveArticle('PUBLISHED')}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#1B3D34] hover:bg-[#132C25] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
                >
                  <Send className="w-3.5 h-3.5" />
                  {form.status === 'PUBLISHED' ? 'Update & Keep Published' : 'Publish Article'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL: ARTICLE PREVIEW ── */}
      {previewPost && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl border border-[#E5E7EB] max-w-3xl w-full max-h-[88vh] flex flex-col shadow-2xl overflow-hidden my-auto">
            <div className="px-6 py-4 border-b border-[#E5E7EB] flex items-center justify-between bg-[#F8F8F6]">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#1B3D34]">
                  Article Preview
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 text-slate-700">
                  {previewPost.status}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setPreviewPost(null)}
                className="p-1 text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 sm:p-8 overflow-y-auto space-y-5">
              <div className="space-y-2">
                <span className="px-2.5 py-0.5 rounded-full bg-[#E8EFE9] text-[#183B32] text-xs font-bold">
                  {previewPost.category}
                </span>
                <h2 className="text-2xl font-bold font-heading text-[#18211E]">
                  {previewPost.title}
                </h2>
                <p className="text-sm text-[#5E6863]">{previewPost.excerpt}</p>
                <div className="text-xs text-[#707873]">By {previewPost.author}</div>
              </div>
              {previewPost.featuredImageUrl && (
                <img
                  src={previewPost.featuredImageUrl}
                  alt={previewPost.title}
                  className="w-full h-56 object-cover rounded-2xl border border-[#E5E7EB]"
                />
              )}
              <div
                className="space-y-3 text-sm text-[#26322D] [&_h2]:text-xl [&_h2]:font-bold [&_h3]:text-lg [&_h3]:font-bold [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_blockquote]:border-l-4 [&_blockquote]:border-[#F28C28] [&_blockquote]:pl-4 [&_blockquote]:italic"
                dangerouslySetInnerHTML={{
                  __html: sanitizeArticleHtml(previewPost.contentHtml),
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL: DELETE CONFIRMATION ── */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-[#E5E7EB] max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold font-heading text-[#18211E]">
                  Delete Article?
                </h3>
                <p className="text-xs text-[#5E6863] mt-1">
                  This permanently removes <strong>{deleteTarget.title}</strong> ({deleteTarget.status}) and removes its public URL if published.
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isSaving}
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                {isSaving ? 'Deleting...' : 'Delete Permanently'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
