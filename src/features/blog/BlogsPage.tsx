import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Clock,
  Compass,
  FileText,
  Search,
  User,
} from 'lucide-react';
import { SEO } from '../../components/common/SEO';
import { BlogPost, fetchPublicBlogs } from '../../api/blogApi';
import { estimateReadingMinutes, formatBlogDate } from './blogSanitizer';

export const BlogsPage: React.FC = () => {
  const navigate = useNavigate();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [featuredPost, setFeaturedPost] = useState<BlogPost | null>(null);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const loadArticles = async (targetPage: number, append: boolean) => {
    try {
      if (append) {
        setIsLoadingMore(true);
      } else {
        setIsLoading(true);
      }
      setError(null);

      const data = await fetchPublicBlogs({
        category: selectedCategory,
        search: searchQuery.trim() || undefined,
        page: targetPage,
        limit: 9,
      });

      setFeaturedPost(data.featuredPost);
      setCategories(data.categories);
      setTotalPages(data.pagination.totalPages);
      setTotalCount(data.pagination.total);
      setPage(data.pagination.page);

      if (append) {
        setPosts((prev) => {
          const seen = new Set(prev.map((item) => item.id));
          const merged = [...prev];
          for (const item of data.posts) {
            if (!seen.has(item.id)) merged.push(item);
          }
          return merged;
        });
      } else {
        setPosts(data.posts);
      }
    } catch (err: any) {
      setError(err.message || 'Unable to load articles right now.');
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadArticles(1, false);
    }, 120);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCategory, searchQuery]);

  // Exclude featured hero card from the secondary grid when showing unmodified "ALL" page 1
  const showFeaturedHero =
    Boolean(featuredPost) && selectedCategory === 'ALL' && !searchQuery.trim() && posts.length > 0;
  const gridPosts = showFeaturedHero && featuredPost
    ? posts.filter((p) => p.id !== featuredPost.id)
    : posts;

  return (
    <div className="min-h-screen bg-[#F8F8F6] text-[#18211E]">
      <SEO
        title="Journal & Home Construction Guides | Hutty"
        description="Architectural planning notes, setback bye-laws, structural steel engineering, and real home construction budgeting guides from Hutty."
        canonicalUrl="https://hutty.in/blogs"
        ogType="website"
      />

      {/* ── EDITORIAL HERO BANNER ── */}
      <section className="relative overflow-hidden bg-[#183B32] text-white border-b border-[#245747]">
        {/* Architectural grid lines */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.16) 1px, transparent 1px)',
            backgroundSize: '64px 64px',
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="max-w-3xl space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-mono font-bold uppercase tracking-widest text-[#E5D5B4]">
              <Compass className="w-3.5 h-3.5 text-[#F28C28]" />
              Hutty Architectural Journal
            </div>
            <h1 className="text-3xl sm:text-5xl font-bold font-heading tracking-tight leading-[1.1]">
              Build with clarity before the first brick is laid.
            </h1>
            <p className="text-sm sm:text-base text-[#D4E2D8] max-w-2xl leading-relaxed">
              Practical field guides on Indian municipal setbacks, structural concrete &amp; steel schedules, material specifications, and transparent residential budgeting.
            </p>
          </div>
        </div>
      </section>

      {/* ── MAIN EDITORIAL CONTENT ── */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
        {/* Category Filters & Search Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#E5E7EB]">
          <div className="flex items-center gap-2 flex-wrap" role="tablist" aria-label="Blog Categories">
            <button
              type="button"
              onClick={() => setSelectedCategory('ALL')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
                selectedCategory === 'ALL'
                  ? 'bg-[#183B32] text-white border-[#183B32] shadow-xs'
                  : 'bg-white text-[#4A5550] border-[#E5E7EB] hover:border-[#183B32]/40'
              }`}
            >
              All Guides
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
                  selectedCategory === cat
                    ? 'bg-[#183B32] text-white border-[#183B32] shadow-xs'
                    : 'bg-white text-[#4A5550] border-[#E5E7EB] hover:border-[#183B32]/40'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-[#707873] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search articles, steel, BBMP..."
              aria-label="Search articles"
              className="w-full pl-10 pr-4 py-2 text-xs bg-white border border-[#E5E7EB] rounded-full focus:outline-none focus:ring-2 focus:ring-[#183B32]/20 focus:border-[#183B32]"
            />
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6" aria-busy="true">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="bg-white rounded-3xl border border-[#E5E7EB] overflow-hidden animate-pulse"
              >
                <div className="h-48 bg-[#E8EFE9]" />
                <div className="p-6 space-y-3">
                  <div className="h-3 w-24 bg-slate-200 rounded" />
                  <div className="h-5 w-4/5 bg-slate-200 rounded" />
                  <div className="h-4 w-full bg-slate-100 rounded" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error Banner */}
        {!isLoading && error && (
          <div className="p-6 bg-white rounded-2xl border border-red-200 text-center space-y-3">
            <p className="text-sm font-semibold text-red-700">{error}</p>
            <button
              type="button"
              onClick={() => loadArticles(1, false)}
              className="px-4 py-2 bg-[#183B32] text-white text-xs font-bold rounded-full cursor-pointer"
            >
              Retry Loading
            </button>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && posts.length === 0 && (
          <section
            aria-label="No published articles"
            className="bg-white rounded-3xl border border-[#E5E7EB] p-10 sm:p-16 text-center max-w-2xl mx-auto shadow-xs space-y-5"
          >
            <div className="w-14 h-14 rounded-2xl bg-[#E8EFE9] text-[#183B32] flex items-center justify-center mx-auto border border-[#CBD5CB]">
              <BookOpen className="w-6 h-6" />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-bold font-heading text-[#18211E]">
                {searchQuery || selectedCategory !== 'ALL'
                  ? 'No matching articles found'
                  : 'Architectural Guides Coming Soon'}
              </h2>
              <p className="text-sm text-[#5E6863] leading-relaxed">
                {searchQuery || selectedCategory !== 'ALL'
                  ? 'Try clearing your search keyword or switching back to All Guides.'
                  : 'Our engineering and architectural research team is preparing new residential construction guides. In the meantime, explore your plot budget interactively.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              {(searchQuery || selectedCategory !== 'ALL') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('ALL');
                  }}
                  className="px-5 py-2.5 rounded-full border border-[#CBD5CB] text-xs font-bold text-[#183B32] hover:bg-[#F8F8F6] cursor-pointer"
                >
                  Show All Guides
                </button>
              )}
              <button
                type="button"
                onClick={() => navigate('/calculator')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#183B32] hover:bg-[#122D26] text-white text-xs font-bold cursor-pointer"
              >
                Plan Your Home Cost
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </section>
        )}

        {/* Featured Article Hero Card */}
        {!isLoading && !error && showFeaturedHero && featuredPost && (
          <article className="bg-white rounded-3xl border border-[#E5E7EB] overflow-hidden shadow-xs hover:shadow-md transition-shadow">
            <div className="grid grid-cols-1 lg:grid-cols-12">
              <Link
                to={`/blogs/${featuredPost.slug}`}
                className="lg:col-span-7 bg-[#E8EFE9] relative overflow-hidden block min-h-[260px] lg:min-h-[360px]"
              >
                {featuredPost.featuredImageUrl ? (
                  <img
                    src={featuredPost.featuredImageUrl}
                    alt={featuredPost.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[#183B32]/40">
                    <FileText className="w-16 h-16" />
                  </div>
                )}
                <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#183B32] text-[#E5D5B4] text-[10px] font-mono font-bold uppercase tracking-widest shadow-xs">
                  Featured Guide
                </span>
              </Link>

              <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-3 flex-wrap text-xs">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#F28C28]/12 text-[#B85E08] font-bold">
                      {featuredPost.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#66716B]">
                      <Calendar className="w-3.5 h-3.5" />
                      {formatBlogDate(featuredPost.publishedAt || featuredPost.createdAt)}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#66716B]">
                      <Clock className="w-3.5 h-3.5" />
                      {estimateReadingMinutes(featuredPost.contentHtml)} min read
                    </span>
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-bold font-heading text-[#18211E] leading-tight">
                    <Link
                      to={`/blogs/${featuredPost.slug}`}
                      className="hover:text-[#183B32] transition-colors"
                    >
                      {featuredPost.title}
                    </Link>
                  </h2>

                  <p className="text-sm text-[#535E58] leading-relaxed">
                    {featuredPost.excerpt}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#F0F1EE] flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2 text-xs font-medium text-[#4A5550]">
                    <User className="w-3.5 h-3.5 text-[#183B32]" />
                    <span>{featuredPost.author}</span>
                  </div>

                  <Link
                    to={`/blogs/${featuredPost.slug}`}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#183B32] hover:text-[#F28C28] transition-colors"
                  >
                    Read article
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </article>
        )}

        {/* Blog Card Grid */}
        {!isLoading && !error && gridPosts.length > 0 && (
          <section aria-label="Published Articles Grid" className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {gridPosts.map((post) => (
                <article
                  key={post.id}
                  className="bg-white rounded-3xl border border-[#E5E7EB] overflow-hidden flex flex-col justify-between shadow-xs hover:shadow-md hover:border-[#CBD5CB] transition-all group"
                >
                  <div>
                    <Link
                      to={`/blogs/${post.slug}`}
                      className="block aspect-[16/9] bg-[#E8EFE9] overflow-hidden relative"
                    >
                      {post.featuredImageUrl ? (
                        <img
                          src={post.featuredImageUrl}
                          alt={post.title}
                          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                          loading="lazy"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[#183B32]/35">
                          <FileText className="w-10 h-10" />
                        </div>
                      )}
                    </Link>

                    <div className="p-6 space-y-3">
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#E8EFE9] text-[#183B32] font-bold">
                          {post.category}
                        </span>
                        <span className="text-[#66716B] inline-flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {formatBlogDate(post.publishedAt || post.createdAt)}
                        </span>
                      </div>

                      <h3 className="text-lg font-bold font-heading text-[#18211E] leading-snug line-clamp-2">
                        <Link
                          to={`/blogs/${post.slug}`}
                          className="hover:text-[#183B32] transition-colors"
                        >
                          {post.title}
                        </Link>
                      </h3>

                      <p className="text-xs text-[#5E6863] leading-relaxed line-clamp-3">
                        {post.excerpt}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 py-4 border-t border-[#F0F1EE] flex items-center justify-between text-xs">
                    <span className="text-[#66716B] font-medium truncate max-w-[160px]">
                      {post.author}
                    </span>
                    <Link
                      to={`/blogs/${post.slug}`}
                      className="inline-flex items-center gap-1 font-bold text-[#183B32] hover:text-[#F28C28] transition-colors shrink-0"
                    >
                      Read article
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>

            {/* Pagination / Load More */}
            {page < totalPages && (
              <div className="text-center pt-2">
                <button
                  type="button"
                  disabled={isLoadingMore}
                  onClick={() => loadArticles(page + 1, true)}
                  className="px-6 py-2.5 rounded-full bg-white border border-[#CBD5CB] hover:border-[#183B32] text-xs font-bold text-[#183B32] transition-all cursor-pointer disabled:opacity-60"
                >
                  {isLoadingMore
                    ? 'Loading more articles...'
                    : `Load more articles (${posts.length} of ${totalCount})`}
                </button>
              </div>
            )}
          </section>
        )}

        {/* Bottom Architectural CTA */}
        <section className="rounded-3xl bg-[#183B32] text-white p-8 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6 border border-[#245747]">
          <div className="space-y-2 max-w-xl">
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#F28C28]">
              Interactive Home Planner
            </span>
            <h2 className="text-2xl font-bold font-heading">
              Ready to see numbers for your own plot?
            </h2>
            <p className="text-xs sm:text-sm text-[#D4E2D8]">
              Enter your plot size, setback rules, floors, and finishes to get a real itemized estimate in under two minutes.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/calculator')}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#F28C28] hover:bg-[#DC7A19] text-white text-xs sm:text-sm font-bold shadow-sm transition-colors cursor-pointer shrink-0"
          >
            Start Free Estimate
            <ArrowRight className="w-4 h-4" />
          </button>
        </section>
      </main>
    </div>
  );
};
