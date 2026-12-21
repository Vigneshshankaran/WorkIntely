import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Clock } from 'lucide-react';
import Seo from '../../components/Seo';
import { blogJsonLd } from '../../data/structuredData';
import BlogCover from './BlogCover';
import { blogPosts, blogCategories } from '../../data/blogPosts';
import { formatDate, readMinutes } from '../../lib/blog';
import './Blog.css';

function PostMeta({ post }) {
  return (
    <div className="blog-meta">
      <span>{formatDate(post.date)}</span>
      <span aria-hidden="true">·</span>
      <span className="blog-meta-read">
        <Clock size={13} aria-hidden="true" />
        {readMinutes(post.content)} min read
      </span>
    </div>
  );
}

function PostCard({ post }) {
  return (
    <article className="blog-card">
      <Link to={`/blog/${post.slug}`} className="blog-card-link">
        <BlogCover post={post} className="blog-card-cover" />
        <div className="blog-card-body">
          <span className="blog-tag">{post.category}</span>
          <h3 className="blog-card-title">{post.title}</h3>
          <p className="blog-card-excerpt">{post.excerpt}</p>
          <PostMeta post={post} />
        </div>
      </Link>
    </article>
  );
}

function FeaturedCard({ post }) {
  return (
    <article className="blog-featured">
      <Link to={`/blog/${post.slug}`} className="blog-featured-link">
        <BlogCover post={post} className="blog-featured-cover" priority />
        <div className="blog-featured-body">
          <span className="blog-tag blog-tag--solid">Featured</span>
          <h2 className="blog-featured-title">{post.title}</h2>
          <p className="blog-featured-excerpt">{post.excerpt}</p>
          <PostMeta post={post} />
          <span className="blog-readmore">
            Read article <ArrowRight size={16} aria-hidden="true" />
          </span>
        </div>
      </Link>
    </article>
  );
}

export default function BlogPage() {
  const [params, setParams] = useSearchParams();
  const requested = params.get('category');
  const category = blogCategories.includes(requested) ? requested : 'All';

  const posts = [...blogPosts].sort((a, b) => b.date.localeCompare(a.date));
  const featured = posts.find((p) => p.featured) || posts[0];

  /* The large card only shows on "All"; a filtered list is just the matching cards. */
  const showFeatured = category === 'All' && featured;
  const gridPosts = posts.filter(
    (p) => (category === 'All' || p.category === category) && !(showFeatured && p.slug === featured.slug)
  );

  const choose = (next) => {
    if (next === 'All') setParams({}, { replace: true });
    else setParams({ category: next }, { replace: true });
  };

  return (
    <div className="blog-page">
      <Seo
        title="Blog"
        description="Practical guides and ideas on hiring, people operations and using AI at work, from the WorkIntel team. Learn how to hire faster and keep the human touch."
        path="/blog"
        jsonLd={blogJsonLd(blogPosts)}
      />

      <section className="blog-hero">
        <div className="container">
          <span className="blog-eyebrow">Blog</span>
          <h1 className="blog-hero-title">Ideas for smarter hiring and people operations</h1>
          <p className="blog-hero-lead">
            Practical guides on hiring, people data, and using AI at work.
          </p>
        </div>
      </section>

      <section className="blog-body">
        <div className="container">
          <div className="blog-filters" role="group" aria-label="Filter by category">
            {['All', ...blogCategories].map((name) => (
              <button
                key={name}
                type="button"
                className={`blog-chip ${category === name ? 'is-active' : ''}`}
                aria-pressed={category === name}
                onClick={() => choose(name)}
              >
                {name}
              </button>
            ))}
          </div>

          {showFeatured && <FeaturedCard post={featured} />}

          {gridPosts.length > 0 && (
            <div className="blog-grid">
              {gridPosts.map((post) => (
                <PostCard key={post.slug} post={post} />
              ))}
            </div>
          )}

          {!showFeatured && gridPosts.length === 0 && (
            <p className="blog-empty">No articles in this category yet. Check back soon.</p>
          )}
        </div>
      </section>
    </div>
  );
}
