import type { ComponentChildren } from "preact";
import { useEffect, useState } from "preact/hooks";
import { firstOpen, loadDone, saveDone } from "../lib/progress";

export type CourseView = {
  id: string;
  number: number;
  title: string;
  question: string;
  // lang: "en" when the title is an English fallback on a Polish page
  lessons: {
    slug: string;
    title: string;
    href: string;
    lang?: string | undefined;
  }[];
  quizHref?: string | undefined;
}[];

type Labels = {
  start: string;
  continue: string; // contains {title}
  progress: string; // contains {done} and {total}
  count: string; // contains {done} and {total}
  finished: string;
  storage: string;
  mark: string; // contains {title}
  quiz: string;
};

const fill = (text: string, done: number, total: number) =>
  text.replace("{done}", String(done)).replace("{total}", String(total));

export default function Course({
  modules,
  labels,
  children,
}: {
  modules: CourseView;
  labels: Labels;
  children?: ComponentChildren; // shown under the start link
}) {
  // null until the storage is read after mount, so server and first client render match
  const [stored, setStored] = useState<string[] | null>(null);
  useEffect(() => {
    const read = () => setStored(loadDone());
    // back/forward cache and other tabs: progress may have changed since this page was drawn
    const restored = (e: PageTransitionEvent) => e.persisted && read();
    read();
    addEventListener("pageshow", restored);
    addEventListener("storage", read);
    return () => {
      removeEventListener("pageshow", restored);
      removeEventListener("storage", read);
    };
  }, []);
  const done = stored ?? [];

  function toggle(slug: string) {
    const next = done.includes(slug)
      ? done.filter((d) => d !== slug)
      : [...done, slug];
    setStored(next);
    saveDone(next);
  }

  const lessons = modules.flatMap((m) => m.lessons);
  const slugs = lessons.map((l) => l.slug);
  const count = slugs.filter((s) => done.includes(s)).length;
  const open = firstOpen(slugs, done);
  const next = lessons.find((l) => l.slug === open);
  const [contBefore, contAfter] = labels.continue.split("{title}");

  return (
    <>
      {next ? (
        <p class="mt-6">
          <a
            href={next.href}
            class="inline-block rounded border border-accent px-4 py-2 font-semibold"
            data-course-start
          >
            {count === 0 ? (
              labels.start
            ) : (
              <>
                {contBefore}
                <span lang={next.lang}>{next.title}</span>
                {contAfter}
              </>
            )}
          </a>
        </p>
      ) : (
        <p class="mt-6 font-semibold" data-course-finished>
          {labels.finished}
        </p>
      )}
      {children}
      <p role="status" class="mt-6 text-sm font-medium">
        {fill(labels.progress, count, slugs.length)}
      </p>
      <div
        aria-hidden="true"
        class="mt-2 h-2 overflow-hidden rounded-full bg-surface"
      >
        <div
          class="h-full bg-accent"
          style={{ width: `${(count / slugs.length) * 100}%` }}
        />
      </div>
      <p class="mt-2 text-sm text-muted">{labels.storage}</p>
      {modules.map((m) => (
        <section
          key={m.id}
          id={`module-${m.id}`}
          class="mt-10 border-t border-line pt-6"
          aria-labelledby={`title-${m.id}`}
        >
          <div class="flex items-baseline justify-between gap-4">
            {/* one text node: two would let hydration double the dot */}
            <h2 id={`title-${m.id}`} class="text-2xl font-semibold">
              {`${m.number}. ${m.title}`}
            </h2>
            <span class="shrink-0 text-sm text-muted">
              {fill(
                labels.count,
                m.lessons.filter((l) => done.includes(l.slug)).length,
                m.lessons.length,
              )}
            </span>
          </div>
          <p class="mt-2 text-muted">{m.question}</p>
          {/* a real number, not ::marker: a phone drew the marker over the checkbox on first load (probably iOS Safari). role: Safari drops list semantics without a marker */}
          <ol role="list" class="mt-4 list-none space-y-2">
            {m.lessons.map((l, i) => (
              <li key={l.slug} class="flex items-start gap-1">
                {/* self-baseline on the number and the title: they line up with each other, not the checkbox */}
                <span class="w-5 shrink-0 self-baseline text-right tabular-nums">
                  {`${i + 1}.`}
                </span>
                <input
                  type="checkbox"
                  aria-label={labels.mark.replace("{title}", l.title)}
                  checked={done.includes(l.slug)}
                  disabled={!stored}
                  onChange={() => toggle(l.slug)}
                  class="mt-0.5 mr-2 size-5 shrink-0 accent-accent"
                />
                <a href={l.href} lang={l.lang} class="min-w-0 self-baseline">
                  {l.title}
                </a>
              </li>
            ))}
          </ol>
          {m.quizHref && (
            <p class="mt-3">
              <a href={m.quizHref}>{labels.quiz}</a>
            </p>
          )}
        </section>
      ))}
    </>
  );
}
