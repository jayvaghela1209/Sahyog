import { Link } from 'react-router';
import { ArrowRight, Clock } from 'lucide-react';
import { PATHS } from '@/constants/routes';
import { BLOG_POSTS } from '@/data/content';
import { formatDate } from '@/lib/date';
import { Avatar, gradientFor } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Section, SectionHeading, Reveal } from '../components/Section';

function PostCover({ slug, className }) {
  return (
    <div className={className} style={{ background: gradientFor(slug) }} aria-hidden>
      <div className="size-full bg-[radial-gradient(circle_at_70%_20%,rgba(255,255,255,0.25),transparent_50%)]" />
    </div>
  );
}

export default function Blog() {
  const [featured, ...rest] = BLOG_POSTS;

  return (
    <Section>
      <SectionHeading
        eyebrow="Blog"
        title="Notes from the impact ecosystem"
        lead="Playbooks, product thinking and data from the front lines of volunteering and CSR."
      />

      {/* Featured */}
      <Reveal className="mt-14">
        <Link to={PATHS.blogPost(featured.slug)} className="group block">
          <Card interactive className="grid overflow-hidden lg:grid-cols-2">
            <PostCover slug={featured.slug} className="h-52 lg:h-full" />
            <div className="flex flex-col p-7 sm:p-9">
              <div className="flex items-center gap-3">
                <Badge tone="accent">{featured.category}</Badge>
                <span className="flex items-center gap-1.5 text-xs text-faint">
                  <Clock className="size-3.5" aria-hidden />
                  {featured.readMinutes} min read
                </span>
              </div>
              <h2 className="mt-4 text-2xl font-extrabold leading-snug group-hover:text-primary">
                {featured.title}
              </h2>
              <p className="mt-3 flex-1 text-[15px] leading-relaxed text-muted">{featured.excerpt}</p>
              <div className="mt-6 flex items-center gap-3">
                <Avatar name={featured.author} seed={featured.author} size="sm" />
                <div>
                  <p className="text-sm font-semibold text-text">{featured.author}</p>
                  <p className="text-xs text-faint">{formatDate(featured.date)}</p>
                </div>
                <ArrowRight
                  className="ml-auto size-5 text-faint transition-transform group-hover:translate-x-1 group-hover:text-primary"
                  aria-hidden
                />
              </div>
            </div>
          </Card>
        </Link>
      </Reveal>

      {/* Grid */}
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((post, index) => (
          <Reveal key={post.slug} delay={(index % 3) * 0.06}>
            <Link to={PATHS.blogPost(post.slug)} className="group block h-full">
              <Card interactive className="flex h-full flex-col overflow-hidden">
                <PostCover slug={post.slug} className="h-36" />
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center gap-3">
                    <Badge tone="outline">{post.category}</Badge>
                    <span className="flex items-center gap-1.5 text-xs text-faint">
                      <Clock className="size-3.5" aria-hidden />
                      {post.readMinutes} min
                    </span>
                  </div>
                  <h3 className="mt-3 text-[15px] font-bold leading-snug group-hover:text-primary">{post.title}</h3>
                  <p className="mt-2 flex-1 text-[13px] leading-relaxed text-muted">{post.excerpt}</p>
                  <div className="mt-5 flex items-center gap-2.5">
                    <Avatar name={post.author} seed={post.author} size="xs" />
                    <p className="text-xs text-muted">
                      {post.author} · <span className="text-faint">{formatDate(post.date)}</span>
                    </p>
                  </div>
                </div>
              </Card>
            </Link>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
