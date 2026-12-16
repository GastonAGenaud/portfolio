import type { Block } from '@/lib/content/publications/types';

import Image from 'next/image';
import Link from 'next/link';
import { Fragment, type ReactNode } from 'react';

// Inline markup used in the content files: `code`, **bold** and [text](url).
const inline = (text: string): ReactNode[] =>
  text.split(/(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g).map((part, i) => {
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link)
      return (
        <Link
          key={i}
          href={link[2]}
          className="text-accent underline-offset-4 hover:underline"
        >
          {link[1]}
        </Link>
      );
    if (part.startsWith('`') && part.endsWith('`'))
      return (
        <code
          key={i}
          className="px-1 py-0.5 font-mono text-[0.85em] rounded bg-accent-light text-accent"
        >
          {part.slice(1, -1)}
        </code>
      );
    if (part.startsWith('**') && part.endsWith('**'))
      return (
        <strong key={i} className="font-semibold text-dark-2">
          {part.slice(2, -2)}
        </strong>
      );
    return <Fragment key={i}>{part}</Fragment>;
  });

export const renderBlock = (block: Block, i: number) => {
  switch (block.type) {
    case 'exercise':
      return (
        <div className="coupon-lab" key={i}>
          <p>{block.question}</p>
          <details>
            <summary>{block.label}</summary>
            <p>{block.answer}</p>
          </details>
        </div>
      );
    case 'h2':
      return (
        <h2
          id={'section-' + i}
          key={i}
          className="mt-12 mb-4 text-2xl font-medium sm:text-3xl text-dark-2"
        >
          {block.text}
        </h2>
      );
    case 'h3':
      return (
        <h3 key={i} className="mt-8 mb-3 text-xl font-medium text-dark-2">
          {block.text}
        </h3>
      );
    case 'p':
      return (
        <p key={i} className="my-4 leading-relaxed">
          {inline(block.text)}
        </p>
      );
    case 'note':
      return (
        <p
          key={i}
          className="px-4 py-3 my-6 text-sm leading-relaxed border-l-4 rounded-r-md border-accent bg-accent-light"
        >
          {inline(block.text)}
        </p>
      );
    case 'list': {
      const Tag = block.ordered ? 'ol' : 'ul';
      return (
        <Tag
          key={i}
          className={`my-4 space-y-2 pl-6 ${
            block.ordered ? 'list-decimal' : 'list-disc'
          } marker:text-accent`}
        >
          {block.items.map((item, j) => (
            <li key={j} className="leading-relaxed">
              {inline(item)}
            </li>
          ))}
        </Tag>
      );
    }
    case 'image': {
      // Diagrams are rendered at 2x, so cap the display width at half.
      const style = { maxWidth: Math.round(block.width / 2) };
      return (
        <figure key={i} className="my-6">
          <div className="p-4 border rounded-md sm:p-6 bg-bg-secondary border-dark-3/30">
            <Image
              src={block.src}
              alt={block.alt}
              width={block.width}
              height={block.height}
              style={style}
              className={`w-full h-auto mx-auto ${
                block.darkSrc ? 'dark:hidden' : ''
              }`}
            />
            {block.darkSrc && (
              <Image
                src={block.darkSrc}
                alt={block.alt}
                width={block.width}
                height={block.height}
                style={style}
                className="hidden w-full h-auto mx-auto dark:block"
              />
            )}
          </div>
          {block.caption && (
            <figcaption className="mt-2 font-mono text-xs text-center">
              {block.caption}
            </figcaption>
          )}
          {block.textVersion && (
            <details className="mt-3">
              <summary className="font-mono text-xs cursor-pointer text-accent">
                {block.textVersion.label}
              </summary>
              <pre
                tabIndex={0}
                className="p-4 mt-2 overflow-x-auto font-mono text-xs leading-relaxed border rounded-md bg-bg-secondary border-dark-3/30 text-dark-2"
              >
                <code>{block.textVersion.text}</code>
              </pre>
            </details>
          )}
        </figure>
      );
    }
    case 'code':
      return (
        <figure key={i} className="my-6">
          {/* Focusable so keyboard users can scroll long lines sideways. */}
          <pre
            tabIndex={0}
            className="p-4 overflow-x-auto font-mono text-xs leading-relaxed border rounded-md sm:text-sm bg-bg-secondary border-dark-3/30 text-dark-2"
          >
            <code>{block.code}</code>
          </pre>
          {block.caption && (
            <figcaption className="mt-2 font-mono text-xs text-center">
              {block.caption}
            </figcaption>
          )}
        </figure>
      );
  }
};
