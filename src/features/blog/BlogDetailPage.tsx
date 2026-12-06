import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  Clock,
  FileText,
  Share2,
  User,
} from 'lucide-react';
import { SEO, buildArticleJsonLd } from '../../components/common/SEO';
import { BlogPost, fetchPublicBlogBySlug } from '../../api/blogApi';
import {
  estimateReadingMinutes,
  formatBlogDate,
  sanitizeArticleHtml,
} from './blogSanitizer';
import { PageArchitecturalBackdrop } from '../../components/graphics/PageArchitecturalBackdrop';

export const BlogDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const [post, setPost] = useState<BlogPost | null>(null);
  const [relatedPosts, setRelatedPosts] = useState<BlogPost[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [notFound, setNotFound] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!slug) {
        setNotFound(true);
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setNotFound(false);
        const data = await fetchPublicBlogBySlug(slug);
        if (!active) return;
        setPost(data.post);
        setRelatedPosts(data.relatedPosts);
      } catch {
        if (!active) return;
        setPost(null);
        setNotFound(true);
      } finally {
        if (active) setIsLoading(false);
      }
    }

    load();
    window.scrollTo({ top: 0, behavior: 'auto' });
    return () => {
      active = false;
    };
  }, [slug]);

  const canonicalUrl = post
    ? `https://hutty.in/blogs/${post.slug}`
    : `https://hutty.in/blogs/${slug || ''}`;

  const safeBodyHtml = useMemo(
    () => (post ? sanitizeArticleHtml(post.contentHtml) : ''),
    [post]
  );

  const structuredData = useMemo(() => {
    if (!post) return null;
    return buildArticleJsonLd({
      headline: post.seoTitle || post.title,
      description: post.metaDescription || post.excerpt,
      image: post.featuredImageUrl,
      authorName: post.author,
      datePublished: post.publishedAt || post.createdAt,
      dateModified: post.updatedAt,
      url: canonicalUrl,
      articleSection: post.category,
    });
  }, [post, canonicalUrl]);

  const handleCopyShareLink = async () => {
    const shareUrl = typeof window !== 'undefined' ? window.location.href : canonicalUrl;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[70vh] bg-[#F8F8F6] py-16 px-4">
        <div className="max-w-3xl mx-auto space-y-6 animate-pulse">
          <div className="h-4 w-32 bg-slate-200 rounded" />
          <div className="h-10 w-4/5 bg-slate-200 rounded" />
          <div className="h-72 bg-[#E8EFE9] rounded-3xl" />
          <div className="space-y-3">
            <div className="h-4 w-full bg-slate-200 rounded" />
            <div className="h-4 w-11/12 bg-slate-200 rounded" />
            <div className="h-4 w-3/4 bg-slate-200 rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (notFound || !post) {
    return (
      <div className="min-h-[70vh] bg-[#F8F8F6] flex items-center justify-center px-4 py-16">
        <SEO
          title="Article Not Found | Hutty Journal"
          description="The requested article could not be found or is no longer published."
          canonicalUrl={canonicalUrl}
        />
        <div className="max-w-lg w-full bg-white rounded-3xl border border-[#E5E7EB] p-8 sm:p-10 text-center space-y-5 shadow-xs">
          <div className="w-12 h-12 rounded-2xl bg-[#E8EFE9] text-[#183B32] flex items-center justify-center mx-auto">
            <FileText className="w-5 h-5" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold font-heading text-[#18211E]">
              Article not available
            </h1>
            <p className="text-sm text-[#5E6863]">
              This guide may have been moved, unpublished, or the link is incorrect.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/blogs"
              className="px-5 py-2.5 rounded-full bg-[#183B32] text-white text-xs font-bold hover:bg-[#122D26] transition-colors"
            >
              Browse All Guides
            </Link>
            <button
              type="button"
              onClick={() => navigate('/calculator')}
              className="px-5 py-2.5 rounded-full border border-[#CBD5CB] text-xs font-bold text-[#183B32] hover:bg-[#F8F8F6] cursor-pointer"
            >
              Open Cost Calculator
            </button>
          </div>
        </div>
      </div>
    );
  }

  const readMins = estimateReadingMinutes(post.contentHtml);

  return (
    <div className="relative min-h-screen bg-[#F8F8F6] text-[#18211E] overflow-x-clip">
      <PageArchitecturalBackdrop variant="article" />
      <SEO
        title={post.seoTitle || `${post.title} | Hutty Journal`}
        description={post.metaDescription || post.excerpt}
        canonicalUrl={canonicalUrl}
        ogType="article"
        ogImage={post.featuredImageUrl || undefined}
        structuredData={structuredData}
      />

      <main className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
        {/* Back Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center justify-between gap-4">
          <Link
            to="/blogs"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#183B32] hover:text-[#F28C28] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            All Architectural Guides
          </Link>

          <button
            type="button"
            onClick={handleCopyShareLink}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#E5E7EB] hover:border-[#183B32] text-xs font-semibold text-[#183B32] cursor-pointer transition-colors"
          >
            {copiedLink ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                Link copied
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5" />
                Share article
              </>
            )}
          </button>
        </nav>

        {/* Semantic Article */}
        <article className="bg-white rounded-3xl border border-[#E5E7EB] overflow-hidden shadow-xs">
          <header className="p-6 sm:p-10 pb-6 space-y-5 border-b border-[#F0F1EE]">
            <div className="flex items-center gap-3 flex-wrap text-xs">
              <span className="px-3 py-1 rounded-full bg-[#E8EFE9] text-[#183B32] font-bold">
                {post.category}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#5E6863]">
                <Calendar className="w-3.5 h-3.5" />
                <time dateTime={post.publishedAt || post.createdAt}>
                  {formatBlogDate(post.publishedAt || post.createdAt)}
                </time>
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#5E6863]">
                <Clock className="w-3.5 h-3.5" />
                {readMins} min read
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-bold font-heading text-[#18211E] leading-[1.15]">
              {post.title}
            </h1>

            <p className="text-base text-[#535E58] leading-relaxed">
              {post.excerpt}
            </p>

            <div className="flex items-center gap-2 pt-1 text-xs font-semibold text-[#183B32]">
              <User className="w-4 h-4 text-[#F28C28]" />
              <span>By {post.author}</span>
            </div>
          </header>

          {post.featuredImageUrl && (
            <div className="aspect-[16/9] bg-[#E8EFE9] border-b border-[#F0F1EE] overflow-hidden">
              <img
                src={post.featuredImageUrl}
                alt={post.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* Sanitized Editorial Prose */}
          <div
            className="p-6 sm:p-10 space-y-5 text-[#26322D] leading-relaxed text-[15px] sm:text-base
              [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:font-heading [&_h2]:text-[#18211E] [&_h2]:mt-8 [&_h2]:mb-3
              [&_h3]:text-xl [&_h3]:font-bold [&_h3]:font-heading [&_h3]:text-[#18211E] [&_h3]:mt-6 [&_h3]:mb-2
              [&_p]:leading-relaxed [&_p]:mb-4
              [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-2 [&_ul]:mb-4
              [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:space-y-2 [&_ol]:mb-4
              [&_blockquote]:border-l-4 [&_blockquote]:border-[#F28C28] [&_blockquote]:bg-[#F8F8F6] [&_blockquote]:px-5 [&_blockquote]:py-3 [&_blockquote]:rounded-r-xl [&_blockquote]:italic [&_blockquote]:text-[#183B32] [&_blockquote]:my-6
              [&_a]:text-[#183B32] [&_a]:underline [&_a]:font-semibold hover:[&_a]:text-[#F28C28]
              [&_strong]:font-bold [&_strong]:text-[#18211E]
              [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:bg-[#F8F8F6] [&_code]:rounded [&_code]:text-xs [&_code]:font-mono"
            dangerouslySetInnerHTML={{ __html: safeBodyHtml }}
          />
        </article>

        {/* Inline Calculator Banner */}
        <section className="rounded-3xl bg-[#183B32] text-white p-7 sm:p-9 flex flex-col sm:flex-row sm:items-center justify-between gap-6 border border-[#245747]">
          <div className="space-y-1.5">
            <h2 className="text-xl font-bold font-heading">
              Estimate these quantities for your plot
            </h2>
            <p className="text-xs sm:text-sm text-[#D4E2D8]">
              Run an instant calculation with city setbacks, steel tonnage, cement bags, and turnkey budget.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/calculator')}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#F28C28] hover:bg-[#DC7A19] text-white text-xs font-bold cursor-pointer shrink-0 transition-colors"
          >
            Launch Calculator
            <ArrowRight className="w-4 h-4" />
          </button>
        </section>

        {/* Related Articles */}
        {relatedPosts.length > 0 && (
          <section aria-label="Related Articles" className="space-y-5 pt-4">
            <h2 className="text-xl font-bold font-heading text-[#18211E]">
              Related Guides
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {relatedPosts.map((rel) => (
                <Link
                  key={rel.id}
                  to={`/blogs/${rel.slug}`}
                  className="bg-white rounded-2xl border border-[#E5E7EB] p-5 hover:border-[#183B32]/40 hover:shadow-sm transition-all flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-2">
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#E8EFE9] text-[#183B32] text-[10px] font-bold">
                      {rel.category}
                    </span>
                    <h3 className="text-sm font-bold font-heading text-[#18211E] line-clamp-2">
                      {rel.title}
                    </h3>
                    <p className="text-xs text-[#5E6863] line-clamp-2">
                      {rel.excerpt}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#183B32]">
                    Read guide
                    <ArrowRight className="w-3 h-3" />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
};
