import { Link, useParams } from 'react-router';
import { ArrowLeft, Clock } from 'lucide-react';
import { PATHS } from '@/constants/routes';
import { BLOG_POSTS } from '@/data/content';
import { formatDate } from '@/lib/date';
import { Avatar, gradientFor } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Separator } from '@/components/ui/Separator';
import { CtaBand } from '../components/CtaBand';
import NotFound from './NotFound';

export default function BlogPost() {
  const { slug } = useParams();
  const post = BLOG_POSTS.find((p) => p.slug === slug);
  if (!post) return <NotFound />;

  const related = BLOG_POSTS.filter((p) => p.slug !== slug && p.category === post.category).slice(0, 2);

  return (
    <div>
      <article className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6">
        <Link
          to={PATHS.blog}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-text"
        >
          <ArrowLeft className="size-4" aria-hidden />
          All posts
        </Link>

        <div className="mt-6 flex items-center gap-3">
          <Badge tone="accent">{post.category}</Badge>
          <span className="flex items-center gap-1.5 text-xs text-faint">
            <Clock className="size-3.5" aria-hidden />
            {post.readMinutes} min read
          </span>
        </div>
        <h1 className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl">{post.title}</h1>
        <p className="mt-4 text-lg leading-relaxed text-muted">{post.excerpt}</p>

        <div className="mt-7 flex items-center gap-3">
          <Avatar name={post.author} seed={post.author} size="md" />
          <div>
            <p className="text-sm font-semibold text-text">{post.author}</p>
            <p className="text-xs text-faint">{formatDate(post.date)}</p>
          </div>
        </div>

        <div
          className="mt-8 h-56 rounded-card sm:h-72"
          style={{ background: gradientFor(post.slug) }}
          aria-hidden
        />

        <div className="mt-10 space-y-6">
          {post.body.map((paragraph, index) => (
            <p key={index} className="text-[16px] leading-[1.85] text-text/90">
              {paragraph}
            </p>
          ))}
        </div>

        <Separator className="my-10" />

        {related.length > 0 && (
          <div>
            <h2 className="text-lg font-bold">Related reading</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {related.map((relatedPost) => (
                <Link key={relatedPost.slug} to={PATHS.blogPost(relatedPost.slug)} className="group block">
                  <Card interactive className="h-full p-5">
                    <Badge tone="outline">{relatedPost.category}</Badge>
                    <h3 className="mt-3 text-sm font-bold leading-snug group-hover:text-primary">
                      {relatedPost.title}
                    </h3>
                    <p className="mt-2 text-xs text-faint">
                      {relatedPost.author} · {formatDate(relatedPost.date)}
                    </p>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        )}
      </article>

      <CtaBand />
    </div>
  );
}
