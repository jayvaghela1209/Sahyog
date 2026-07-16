import { formatDate } from '@/lib/date';
import { Card } from '@/components/ui/Card';

/** Shared layout for Privacy / Terms. sections: [{ id, title, paragraphs[] | items[] }] */
export function LegalPage({ title, updatedAt, intro, sections }) {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6">
      <p className="text-[13px] font-semibold uppercase tracking-widest text-accent">Legal</p>
      <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">{title}</h1>
      <p className="mt-2 text-sm text-faint">Last updated {formatDate(updatedAt)}</p>
      <p className="mt-6 text-[15px] leading-relaxed text-muted">{intro}</p>

      <Card className="mt-8 p-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-faint">On this page</p>
        <ol className="mt-3 grid gap-1.5 sm:grid-cols-2">
          {sections.map((section, index) => (
            <li key={section.id}>
              <a href={`#${section.id}`} className="text-sm text-primary hover:underline">
                {index + 1}. {section.title}
              </a>
            </li>
          ))}
        </ol>
      </Card>

      <div className="mt-10 space-y-10">
        {sections.map((section, index) => (
          <section key={section.id} id={section.id} className="scroll-mt-24">
            <h2 className="text-lg font-bold">
              {index + 1}. {section.title}
            </h2>
            {section.paragraphs?.map((paragraph, pIndex) => (
              <p key={pIndex} className="mt-3 text-[15px] leading-relaxed text-muted">
                {paragraph}
              </p>
            ))}
            {section.items && (
              <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-muted marker:text-faint">
                {section.items.map((item, iIndex) => (
                  <li key={iIndex}>{item}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
