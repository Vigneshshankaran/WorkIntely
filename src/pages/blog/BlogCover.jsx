import React from 'react';
import { FileText, Users, Database, Sparkles, Brain, Target, BookOpen, TrendingUp } from 'lucide-react';

/* Icons a post can pick with `cover.icon` in src/data/blogPosts.js. */
const ICONS = {
  file: FileText,
  users: Users,
  database: Database,
  sparkles: Sparkles,
  brain: Brain,
  target: Target,
  book: BookOpen,
  trend: TrendingUp
};

/* The picture area of a card or article. Uses the post's own image when it has
   one, otherwise a flat branded cover so every post still looks finished. */
export default function BlogCover({ post, className = '' }) {
  if (post.image) {
    return (
      <div className={`blog-cover blog-cover--image ${className}`}>
        <img src={post.image} alt="" loading="lazy" />
      </div>
    );
  }

  const CoverIcon = ICONS[post.cover?.icon] || FileText;
  const tone = post.cover?.tone || 'violet';

  return (
    <div className={`blog-cover blog-cover--${tone} ${className}`} aria-hidden="true">
      <span className="blog-cover-badge">
        <CoverIcon size={34} strokeWidth={1.6} />
      </span>
    </div>
  );
}
