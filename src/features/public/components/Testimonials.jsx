import { useCallback, useEffect, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { cn } from '@/lib/cn';
import { TESTIMONIALS } from '@/data/content';
import { Avatar } from '@/components/ui/Avatar';
import { IconButton } from '@/components/ui/Button';

export function Testimonials() {
  const [emblaRef, emblaApi] = useEmblaCarousel({ align: 'start', loop: true });
  const [selected, setSelected] = useState(0);

  const onSelect = useCallback(() => {
    if (emblaApi) setSelected(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.on('select', onSelect);
    return () => emblaApi.off('select', onSelect);
  }, [emblaApi, onSelect]);

  return (
    <div>
      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex gap-5">
          {TESTIMONIALS.map((testimonial) => (
            <figure
              key={testimonial.name}
              className="min-w-0 flex-[0_0_100%] rounded-card border border-border bg-surface p-7 shadow-xs sm:flex-[0_0_55%] lg:flex-[0_0_38%]"
            >
              <Quote className="size-6 text-accent" aria-hidden />
              <blockquote className="mt-4 text-[15px] leading-relaxed text-text">
                “{testimonial.quote}”
              </blockquote>
              <figcaption className="mt-6 flex items-center gap-3">
                <Avatar name={testimonial.name} seed={testimonial.name} size="sm" />
                <span>
                  <span className="block text-sm font-semibold text-text">{testimonial.name}</span>
                  <span className="block text-xs text-muted">{testimonial.role}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
      <div className="mt-7 flex items-center justify-center gap-3">
        <IconButton label="Previous testimonial" variant="secondary" size="icon-sm" onClick={() => emblaApi?.scrollPrev()}>
          <ChevronLeft className="size-4" aria-hidden />
        </IconButton>
        <div className="flex gap-1.5">
          {TESTIMONIALS.map((_, index) => (
            <button
              key={index}
              type="button"
              aria-label={`Go to testimonial ${index + 1}`}
              onClick={() => emblaApi?.scrollTo(index)}
              className={cn(
                'h-1.5 rounded-full transition-all',
                index === selected ? 'w-6 bg-primary' : 'w-1.5 bg-border-strong hover:bg-faint'
              )}
            />
          ))}
        </div>
        <IconButton label="Next testimonial" variant="secondary" size="icon-sm" onClick={() => emblaApi?.scrollNext()}>
          <ChevronRight className="size-4" aria-hidden />
        </IconButton>
      </div>
    </div>
  );
}
