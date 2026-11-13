import { groupH3, toArticleHtml } from "@/lib/html";
import { Leaf } from "./Leaf";

type Layout = "standard" | "steps" | "values";
const Html = ({ html, className = "" }: { html: string; className?: string }) =>
  html ? <div className={`article-body ${className}`} dangerouslySetInnerHTML={{ __html: html }} /> : null;

/** Render isi artikel sesuai layout. HTML selalu disanitasi ulang saat render. */
export function ArticleContent({ content, layout }: { content: string; layout: Layout }) {
  const html = toArticleHtml(content);
  if (layout === "standard") return <Html html={html} className="mx-auto max-w-[65ch]" />;
  const g = groupH3(html);

  if (layout === "steps") {
    return (
      <div className="mx-auto max-w-3xl">
        <Html html={g.before} className="mb-10" />
        <ol className="border-t border-line">
          {g.items.map((it, i) => (
            <li key={i} className="grid grid-cols-[3rem_1fr] gap-x-4 border-b border-line py-7 sm:grid-cols-[5rem_1fr]">
              <span aria-hidden className="font-serif text-4xl leading-none text-sage sm:text-5xl">{i + 1}</span>
              <div>
                <h3 className="text-2xl sm:text-3xl">{it.title}</h3>
                <Html html={it.body} className="mt-2" />
              </div>
            </li>
          ))}
        </ol>
        <Html html={g.after} className="mt-10" />
      </div>
    );
  }

  return (
    <div>
      <Html html={g.before} className="values-intro mx-auto max-w-3xl text-center [&_blockquote]:mx-auto [&_blockquote]:max-w-[30ch] [&_blockquote]:border-0 [&_blockquote]:p-0 [&_blockquote]:text-3xl sm:[&_blockquote]:text-4xl" />
      <ul className="mt-14 grid gap-10 md:grid-cols-3 md:gap-8">
        {g.items.map((it, i) => (
          <li key={i} className="border-t border-forest pt-6">
            <Leaf className="size-8 text-sage" />
            <h3 className="mt-4 text-3xl">{it.title}</h3>
            <Html html={it.body} className="mt-3" />
          </li>
        ))}
      </ul>
      <Html html={g.after} className="mx-auto mt-14 max-w-2xl text-center font-serif text-2xl italic text-forest" />
    </div>
  );
}

