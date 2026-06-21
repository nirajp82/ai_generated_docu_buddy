import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { Components } from 'react-markdown';

interface MarkdownContentProps {
  content: string;
  className?: string;
  variant?: 'default' | 'chat';
}

/** Unwrap fenced blocks that are really markdown tables, not code. */
function normalizeMarkdown(content: string): string {
  return content.replace(
    /```(?:markdown|md|text)?\s*\n([\s\S]*?\|[\s\S]*?)```/gi,
    (_, inner: string) => {
      const trimmed = inner.trim();
      return trimmed.includes('|') && trimmed.includes('---') ? `\n${trimmed}\n` : `\`\`\`\n${inner}\`\`\``;
    },
  );
}

const components: Components = {
  table: ({ children, ...props }) => (
    <div className="prose-table-wrap">
      <table {...props}>{children}</table>
    </div>
  ),
};

export function MarkdownContent({ content, className = '', variant = 'default' }: MarkdownContentProps) {
  return (
    <div className={`prose-docubuddy ${variant === 'chat' ? 'prose-docubuddy--chat' : ''} ${className}`}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {normalizeMarkdown(content)}
      </ReactMarkdown>
    </div>
  );
}
