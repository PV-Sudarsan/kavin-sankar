import { Fragment, type ElementType } from 'react';

/**
 * Splits a title into words wrapped in masks so each can rise into view.
 * Screen readers get the plain text once via aria-label.
 */
export function Lines({ text, as: Tag = 'span', className, id }: { text: string; as?: ElementType; className?: string; id?: string }) {
  const words = text.split(' ');
  return (
    <Tag className={`split ${className ?? ''}`} aria-label={text} id={id} tabIndex={Tag === 'h1' ? -1 : undefined}>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="split-mask" aria-hidden="true">
            <span className="split-word" style={{ ['--i' as string]: i }}>
              {w}
            </span>
          </span>
          {i < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </Tag>
  );
}
