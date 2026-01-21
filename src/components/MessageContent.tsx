import { memo, useMemo } from 'react';

interface Props {
  content: string;
}

function parseMarkdown(text: string) {
  const parts: React.ReactNode[] = [];
  const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g;
  let lastIndex = 0;
  let match;
  let key = 0;  

  while ((match = codeBlockRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(
        <span key={key++}>{parseBold(text.slice(lastIndex, match.index))}</span>
      );
    }
    parts.push(
      <pre
        key={key++}
        className="bg-gray-800 text-green-400 p-3 rounded my-2 overflow-x-auto text-sm"
      >
        <code>{match[2]}</code>
      </pre>
    );
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    parts.push(<span key={key++}>{parseBold(text.slice(lastIndex))}</span>);
  }

  return parts;
}

function parseBold(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g);
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i}>{part}</strong> : part
  );
}

export const MessageContent = memo(function MessageContent({ content }: Props) {
  const rendered = useMemo(() => parseMarkdown(content), [content]);
  return <div className="whitespace-pre-wrap">{rendered}</div>;
});
