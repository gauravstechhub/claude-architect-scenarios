import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { copyTextToClipboard } from '../utils/clipboard';

interface MarkdownRendererProps {
  content: string;
  onNavigatePath?: (path: string) => void;
}

function renderInline(
  text: string,
  onNavigatePath?: (path: string) => void
): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const tokenRegex =
    /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|(?<![\w])_[^_\n]+_(?![\w])|\[([^\]]+)\]\(([^)]+)\))/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyCounter = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code
          key={`code-${keyCounter++}`}
          className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[0.875em] text-slate-800 border border-slate-200/80"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(
        <strong key={`bold-${keyCounter++}`} className="font-semibold text-slate-900">
          {renderInline(token.slice(2, -2), onNavigatePath)}
        </strong>
      );
    } else if (
      (token.startsWith('*') && token.endsWith('*')) ||
      (token.startsWith('_') && token.endsWith('_'))
    ) {
      nodes.push(
        <em key={`em-${keyCounter++}`} className="italic text-slate-700">
          {renderInline(token.slice(1, -1), onNavigatePath)}
        </em>
      );
    } else if (match[2] && match[3]) {
      const label = match[2];
      const href = match[3];
      const isExternal = href.startsWith('http://') || href.startsWith('https://');
      if (isExternal) {
        nodes.push(
          <a
            key={`link-${keyCounter++}`}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-[#0369A1] underline decoration-[#0369A1]/40 underline-offset-2 hover:decoration-[#0369A1]"
          >
            {label}
          </a>
        );
      } else if (onNavigatePath) {
        nodes.push(
          <button
            key={`nav-${keyCounter++}`}
            type="button"
            onClick={() => onNavigatePath(href)}
            className="inline font-medium text-[#0369A1] underline decoration-[#0369A1]/40 underline-offset-2 hover:decoration-[#0369A1] text-left"
          >
            {label}
          </button>
        );
      } else {
        nodes.push(
          <span
            key={`ref-${keyCounter++}`}
            className="font-medium text-[#0369A1] underline decoration-slate-300 underline-offset-2"
          >
            {label}
          </span>
        );
      }
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

function CodeBlock({ code, language }: { code: string; language: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(code);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="my-5 overflow-hidden rounded-lg border border-slate-200 bg-slate-900 text-slate-100">
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/60 px-4 py-2 text-xs text-slate-400">
        <span className="font-mono">{language || 'text'}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded px-2 py-1 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed text-slate-100">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export function MarkdownRenderer({ content, onNavigatePath }: MarkdownRendererProps) {
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  const elements: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block
    if (line.trim().startsWith('```')) {
      const lang = line.trim().slice(3).trim();
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      elements.push(
        <CodeBlock key={`cb-${i}`} code={codeLines.join('\n')} language={lang} />
      );
      i += 1;
      continue;
    }

    // Blank line
    if (!line.trim()) {
      i += 1;
      continue;
    }

    // Horizontal rule
    if (/^---+$/.test(line.trim())) {
      elements.push(<hr key={`hr-${i}`} className="my-6 border-slate-200" />);
      i += 1;
      continue;
    }

    // Headings (H1-H6)
    const headingMatch = /^(#{1,6})\s+(.*)$/.exec(line);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const text = headingMatch[2];
      if (level === 1) {
        elements.push(
          <h1
            key={`h1-${i}`}
            className="mb-4 mt-1 font-display text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl"
            style={{ textWrap: 'balance' }}
          >
            {renderInline(text, onNavigatePath)}
          </h1>
        );
      } else if (level === 2) {
        elements.push(
          <h2
            key={`h2-${i}`}
            className="mb-3 mt-7 font-display text-xl font-semibold tracking-tight text-slate-900"
          >
            {renderInline(text, onNavigatePath)}
          </h2>
        );
      } else if (level === 3) {
        elements.push(
          <h3
            key={`h3-${i}`}
            className="mb-2 mt-5 font-display text-base font-semibold text-slate-900"
          >
            {renderInline(text, onNavigatePath)}
          </h3>
        );
      } else {
        elements.push(
          <h4
            key={`h4-${i}`}
            className="mb-2 mt-5 font-display text-sm font-semibold uppercase tracking-wide text-slate-700"
          >
            {renderInline(text, onNavigatePath)}
          </h4>
        );
      }
      i += 1;
      continue;
    }

    // Blockquote (clean surface callout, no thick left border)
    if (line.trim().startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i += 1;
      }
      elements.push(
        <blockquote
          key={`bq-${i}`}
          className="my-5 rounded-lg border border-slate-200 bg-slate-50 px-5 py-4 text-[15px] leading-relaxed text-slate-700"
        >
          {renderInline(quoteLines.join(' '), onNavigatePath)}
        </blockquote>
      );
      continue;
    }

    // Table
    if (
      line.trim().startsWith('|') &&
      i + 1 < lines.length &&
      /^\|[\s:-]+\|/.test(lines[i + 1].trim())
    ) {
      const parseRow = (rowLine: string) => {
        const trimmed = rowLine.trim().replace(/^\|/, '').replace(/\|$/, '');
        const cells: string[] = [];
        let current = '';
        for (let idx = 0; idx < trimmed.length; idx += 1) {
          if (trimmed[idx] === '\\' && trimmed[idx + 1] === '|') {
            current += '|';
            idx += 1;
          } else if (trimmed[idx] === '|') {
            cells.push(current.trim());
            current = '';
          } else {
            current += trimmed[idx];
          }
        }
        cells.push(current.trim());
        return cells;
      };

      const headers = parseRow(line);
      i += 2; // skip separator
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(parseRow(lines[i]));
        i += 1;
      }

      elements.push(
        <div
          key={`tbl-${i}`}
          className="my-5 overflow-x-auto rounded-lg border border-slate-200 bg-white"
        >
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700">
                {headers.map((header, idx) => (
                  <th key={idx} className="px-4 py-3 whitespace-nowrap">
                    {renderInline(header, onNavigatePath)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {rows.map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-slate-50/70">
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="px-4 py-3 align-top leading-relaxed">
                      {renderInline(cell, onNavigatePath)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Unordered or checklist list (supports 2+ space nested sub-bullets)
    if (/^[-*]\s+/.test(line)) {
      const items: { text: string; subItems: string[] }[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i])) {
        const text = lines[i].replace(/^[-*]\s+/, '').trim();
        const subItems: string[] = [];
        i += 1;
        while (i < lines.length && /^\s{2,}[-*]\s+/.test(lines[i])) {
          subItems.push(lines[i].trim().replace(/^[-*]\s+/, ''));
          i += 1;
        }
        items.push({ text, subItems });
      }
      elements.push(
        <ul key={`ul-${i}`} className="my-4 space-y-2 pl-5 text-[15px] leading-relaxed text-slate-700 list-disc">
          {items.map((item, idx) => {
            if (item.text.startsWith('[ ] ') || item.text.startsWith('[x] ')) {
              const checked = item.text.startsWith('[x] ');
              return (
                <li key={idx} className="list-none -ml-5 flex items-start gap-2.5">
                  <span
                    className={`mt-1 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border text-[10px] ${
                      checked
                        ? 'border-[#0284C7] bg-[#0284C7] text-white'
                        : 'border-slate-300 bg-white text-transparent'
                    }`}
                    aria-hidden="true"
                  >
                    ✓
                  </span>
                  <span>{renderInline(item.text.slice(4), onNavigatePath)}</span>
                </li>
              );
            }
            return (
              <li key={idx}>
                {renderInline(item.text, onNavigatePath)}
                {item.subItems.length > 0 && (
                  <ul className="mt-2 space-y-1.5 pl-5 list-[circle] text-[14px]">
                    {item.subItems.map((sub, sIdx) => (
                      <li key={sIdx}>{renderInline(sub, onNavigatePath)}</li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      );
      continue;
    }

    // Ordered list (supports indented continuation lines & nested sub-bullets)
    if (/^\d+\.\s+/.test(line.trim())) {
      const items: { text: string; subItems: string[] }[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        let itemText = lines[i].trim().replace(/^\d+\.\s+/, '');
        const subItems: string[] = [];
        i += 1;
        while (
          i < lines.length &&
          /^\s+\S/.test(lines[i]) &&
          !/^\s*\d+\.\s+/.test(lines[i]) &&
          !lines[i].trim().startsWith('```')
        ) {
          if (/^\s{2,}[-*]\s+/.test(lines[i])) {
            subItems.push(lines[i].trim().replace(/^[-*]\s+/, ''));
          } else {
            itemText += ' ' + lines[i].trim();
          }
          i += 1;
        }
        items.push({ text: itemText, subItems });
      }
      elements.push(
        <ol key={`ol-${i}`} className="my-4 space-y-2 pl-5 text-[15px] leading-relaxed text-slate-700 list-decimal">
          {items.map((item, idx) => (
            <li key={idx}>
              {renderInline(item.text, onNavigatePath)}
              {item.subItems.length > 0 && (
                <ul className="mt-2 space-y-1.5 pl-5 list-disc text-[14px]">
                  {item.subItems.map((sub, sIdx) => (
                    <li key={sIdx}>{renderInline(sub, onNavigatePath)}</li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Paragraph (collect consecutive plain lines, with failsafe progress guarantee)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('#') &&
      !lines[i].trim().startsWith('```') &&
      !lines[i].trim().startsWith('>') &&
      !lines[i].trim().startsWith('|') &&
      !/^[-*]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !/^---+$/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }

    if (paraLines.length === 0 && i < lines.length) {
      paraLines.push(lines[i].trim());
      i += 1;
    }

    elements.push(
      <p key={`p-${i}`} className="my-3.5 text-[15px] leading-7 text-slate-700">
        {renderInline(paraLines.join(' '), onNavigatePath)}
      </p>
    );
  }

  return <div className="max-w-[74ch]">{elements}</div>;
}
