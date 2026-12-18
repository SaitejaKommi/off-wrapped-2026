import type { CSSProperties } from 'react';

/** Word-by-word masked reveal (each word slides up from below its line). Server-safe: pure CSS animation. */
export default function Words({ text, from = 0 }: { text: string; from?: number }) {
  return (
    <>
      {text.split(' ').map((w, k) => (
        <span className="w" key={k}>
          <span className="wi" style={{ '--i': from + k } as CSSProperties}>{w}</span>
        </span>
      ))}
    </>
  );
}
