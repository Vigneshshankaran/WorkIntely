import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Clock, Link as LinkIcon } from 'lucide-react';
import Seo, { SITE_URL } from '../../components/Seo';
import NotFoundPage from '../NotFoundPage';
import BlogCover from './BlogCover';
import { blogPosts, getPostBySlug } from '../../data/blogPosts';
import { articleJsonLd, breadcrumbJsonLd, faqJsonLd } from '../../data/structuredData';
import { trackEvent } from '../../lib/analytics';
import { formatDate, getFaq, getToc, initials, readMinutes, withHeadingIds } from '../../lib/blog';
import './Blog.css';

/* Offset for the sticky header when jumping to a heading. */
const HEADER_OFFSET = 96;

/* Turns **double stars** in a text into bold. Plain text otherwise (never raw HTML). */
function Inline({ text }) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') && part.length > 4
      ? <strong key={i}>{part.slice(2, -2)}</strong>
      : part
  );
}

function Block({ block }) {
  switch (block.type) {
    case 'answer':
      return (
        <aside className="blog-answer" aria-label="The short answer">
          <p className="blog-answer-label">The short answer</p>
          <p className="blog-answer-text"><Inline text={block.text} /></p>
        </aside>
      );
    case 'h2':
      return <h2 id={block.id}>{block.text}</h2>;
    case 'h3':
      return <h3 id={block.id}>{block.text}</h3>;
    case 'p':
      return <p><Inline text={block.text} /></p>;
    case 'ul':
      return <ul>{block.items.map((item) => <li key={item}><Inline text={item} /></li>)}</ul>;
    case 'ol':
      return <ol>{block.items.map((item) => <li key={item}><Inline text={item} /></li>)}</ol>;
    case 'quote':
      return <blockquote><Inline text={block.text} /></blockquote>;
    default:
      return null;
  }
}

/* Table of contents: the article's headings, with the section being read highlighted. */
function Toc({ items, activeId }) {
  const jump = (event, id) => {
    event.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.history.replaceState(null, '', `#${id}`);
  };

  return (
    <nav className="blog-toc" aria-label="Table of contents">
      <p className="blog-toc-title">On this page</p>
      <ol className="blog-toc-list">
        {items.map((item) => (
          <li key={item.id} className={item.level === 3 ? 'is-sub' : ''}>
            <a
              href={`#${item.id}`}
              className={activeId === item.id ? 'is-active' : ''}
              aria-current={activeId === item.id ? 'true' : undefined}
              onClick={(e) => jump(e, item.id)}
            >
              {item.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

function ShareLinks({ post }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);
  const url = `${SITE_URL}/blog/${post.slug}`;

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const track = (method) => trackEvent('share', { method, content_type: 'blog', item_id: post.slug });

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      track('copy_link');
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* Clipboard blocked: nothing useful to do, the link is still in the address bar. */
    }
  };

  return (
    <div className="blog-share">
      <p className="blog-toc-title">Share</p>
      <div className="blog-share-row">
        <a
          className="blog-share-btn"
          href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Share on LinkedIn"
          onClick={() => track('linkedin')}
        >
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="currentColor">
            <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
          </svg>
        </a>
        <a
          className="blog-share-btn"
          href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(post.title)}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Share on X"
          onClick={() => track('x')}
        >
          <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" fill="currentColor">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
        </a>
        <button type="button" className="blog-share-btn" onClick={copy} aria-label="Copy link">
          {copied ? <Check size={16} aria-hidden="true" /> : <LinkIcon size={16} aria-hidden="true" />}
        </button>
        <span className="blog-share-note" role="status">{copied ? 'Link copied' : ''}</span>
      </div>
    </div>
  );
}

function Article({ post }) {
  const content = useMemo(() => withHeadingIds(post.content), [post]);
  const toc = useMemo(() => getToc(content), [content]);
  const [activeId, setActiveId] = useState(toc[0]?.id ?? null);
  const minutes = readMinutes(post.content);
  const path = `/blog/${post.slug}`;
  const faq = useMemo(() => getFaq(content), [content]);

  /* Highlight the heading nearest the top of the screen as the reader scrolls. */
  useEffect(() => {
    if (toc.length === 0) return undefined;
    const elements = toc.map((t) => document.getElementById(t.id)).filter(Boolean);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveId(visible[0].target.id);
      },
      { rootMargin: `-${HEADER_OFFSET}px 0px -65% 0px` }
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [toc]);

  const related = useMemo(
    () =>
      blogPosts
        .filter((p) => p.slug !== post.slug)
        .sort(
          (a, b) =>
            Number(b.category === post.category) - Number(a.category === post.category) ||
            b.date.localeCompare(a.date)
        )
        .slice(0, 3),
    [post]
  );

  return (
    <div className="blog-page blog-article-page">
      <Seo
        title={post.metaTitle || post.title}
        description={post.excerpt}
        path={path}
        image={post.ogImage ? `${SITE_URL}${post.ogImage}` : undefined}
        type="article"
        publishedTime={post.date}
        section={post.category}
        jsonLd={[
          breadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Blog', path: '/blog' },
            { name: post.title, path }
          ]),
          articleJsonLd({
            title: post.title,
            description: post.excerpt,
            path,
            datePublished: post.date,
            authorName: post.author.name,
            keywords: post.keywords,
            section: post.category,
            image: post.ogImage ? `${SITE_URL}${post.ogImage}` : undefined
          }),
          ...(faq.length ? [faqJsonLd(faq)] : [])
        ]}
      />

      <header className="blog-article-head">
        <div className="container">
          <Link to="/blog" className="blog-back">
            <ArrowLeft size={15} aria-hidden="true" /> Back to blog
          </Link>
          <span className="blog-tag">{post.category}</span>
          <h1 className="blog-article-title">{post.title}</h1>
          {post.subtitle && <p className="blog-article-subtitle">{post.subtitle}</p>}
          <div className="blog-byline">
            <span className="blog-avatar" aria-hidden="true">{initials(post.author.name)}</span>
            <span className="blog-byline-name">{post.author.name}</span>
            <span aria-hidden="true">·</span>
            <span>{formatDate(post.date)}</span>
            <span aria-hidden="true">·</span>
            <span className="blog-meta-read">
              <Clock size={13} aria-hidden="true" /> {minutes} min read
            </span>
          </div>
        </div>
      </header>

      <div className="container">
        <BlogCover post={post} className="blog-article-cover" priority describe />
      </div>

      <div className="container blog-article-grid">
        <aside className="blog-aside">
          {toc.length >= 2 && <Toc items={toc} activeId={activeId} />}
          <ShareLinks post={post} />
        </aside>

        <article className="blog-prose">
          {content.map((block, i) => (
            <Block key={`${block.type}-${i}`} block={block} />
          ))}

          <div className="blog-cta">
            <div>
              <p className="blog-cta-title">See how WorkIntel supports hiring and people operations</p>
              <p className="blog-cta-text">One platform for recruiting, records, learning, and performance.</p>
            </div>
            <Link to="/WiTalents" className="btn blog-cta-btn">
              <span>Explore WiTalents</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </article>
      </div>

      {related.length > 0 && (
        <section className="blog-related">
          <div className="container">
            <h2 className="blog-related-title">Related articles</h2>
            <div className="blog-grid">
              {related.map((p) => (
                <article className="blog-card" key={p.slug}>
                  <Link to={`/blog/${p.slug}`} className="blog-card-link">
                    <BlogCover post={p} className="blog-card-cover" />
                    <div className="blog-card-body">
                      <span className="blog-tag">{p.category}</span>
                      <h3 className="blog-card-title">{p.title}</h3>
                      <div className="blog-meta">
                        <span>{formatDate(p.date)}</span>
                      </div>
                    </div>
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export default function BlogPostPage() {
  const { slug } = useParams();
  const post = getPostBySlug(slug);
  if (!post) return <NotFoundPage />;
  /* key = a fresh article (and a fresh scroll highlight) when moving between posts. */
  return <Article key={post.slug} post={post} />;
}
