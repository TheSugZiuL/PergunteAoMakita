"use client";

import * as React from "react";

type Props = {
  content: string;
  className?: string;
};

export function MarkdownMessage({ content, className }: Props) {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trimEnd();

    if (!line.trim()) {
      i += 1;
      continue;
    }

    if (/^```/.test(line)) {
      const code: string[] = [];
      i += 1;
      while (i < lines.length && !/^```/.test(lines[i].trim())) {
        code.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1;
      blocks.push(
        <pre key={`code-${i}`} className="my-3 overflow-x-auto rounded-xl bg-muted p-3">
          <code>{code.join("\n")}</code>
        </pre>
      );
      continue;
    }

    const heading = line.match(/^(#{1,3})\s+(.+)$/);
    if (heading) {
      const level = heading[1].length;
      const text = heading[2].trim();
      const parsed = renderInline(text);
      if (level === 1) blocks.push(<h1 key={`h1-${i}`}>{parsed}</h1>);
      else if (level === 2) blocks.push(<h2 key={`h2-${i}`}>{parsed}</h2>);
      else blocks.push(<h3 key={`h3-${i}`}>{parsed}</h3>);
      i += 1;
      continue;
    }

    if (/^>\s+/.test(line)) {
      const quote: string[] = [];
      while (i < lines.length && /^>\s+/.test(lines[i].trim())) {
        quote.push(lines[i].trim().replace(/^>\s+/, ""));
        i += 1;
      }
      blocks.push(
        <blockquote key={`q-${i}`} className="my-3 border-l-2 border-border pl-3">
          {renderInline(quote.join(" "))}
        </blockquote>
      );
      continue;
    }

    if (/^[-*]\s+/.test(line)) {
      const items: React.ReactNode[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(<li key={`ul-${i}`}>{renderInline(lines[i].trim().replace(/^[-*]\s+/, ""))}</li>);
        i += 1;
      }
      blocks.push(
        <ul key={`ulb-${i}`} className="mb-3 ml-6 list-disc">
          {items}
        </ul>
      );
      continue;
    }

    if (/^\d+\.\s+/.test(line)) {
      const items: React.ReactNode[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(<li key={`ol-${i}`}>{renderInline(lines[i].trim().replace(/^\d+\.\s+/, ""))}</li>);
        i += 1;
      }
      blocks.push(
        <ol key={`olb-${i}`} className="mb-3 ml-6 list-decimal">
          {items}
        </ol>
      );
      continue;
    }

    const paragraph: string[] = [];
    while (i < lines.length) {
      const next = lines[i].trimEnd();
      if (!next.trim()) break;
      if (/^(#{1,3})\s+/.test(next) || /^```/.test(next) || /^>\s+/.test(next) || /^[-*]\s+/.test(next) || /^\d+\.\s+/.test(next)) break;
      paragraph.push(next.trim());
      i += 1;
    }
    blocks.push(
      <p key={`p-${i}`} className="mb-3 last:mb-0">
        {renderInline(paragraph.join(" "))}
      </p>
    );
  }

  return (
    <div
      className={
        className ??
        "text-sm leading-6 [&_h1]:mb-3 [&_h1]:text-base [&_h1]:font-semibold [&_h2]:mb-3 [&_h2]:text-[15px] [&_h2]:font-semibold [&_h3]:mb-2 [&_h3]:text-sm [&_h3]:font-semibold [&_li]:mb-1 [&_a]:text-primary [&_a]:underline [&_code]:rounded [&_code]:bg-muted [&_code]:px-1 [&_code]:py-0.5"
      }
    >
      {blocks}
    </div>
  );
}

function renderInline(text: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const pattern = /(\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)|`([^`]+)`|\*\*([^*]+)\*\*|__([^_]+)__|\*([^*]+)\*|_([^_]+)_)/g;
  let last = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > last) nodes.push(text.slice(last, match.index));

    if (match[2] && match[3]) {
      nodes.push(
        <a key={`a-${match.index}`} href={match[3]} target="_blank" rel="noreferrer">
          {match[2]}
        </a>
      );
    } else if (match[4]) {
      nodes.push(<code key={`c-${match.index}`}>{match[4]}</code>);
    } else if (match[5] || match[6]) {
      nodes.push(<strong key={`b-${match.index}`}>{match[5] ?? match[6]}</strong>);
    } else if (match[7] || match[8]) {
      nodes.push(<em key={`i-${match.index}`}>{match[7] ?? match[8]}</em>);
    }

    last = pattern.lastIndex;
  }

  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}
