import ReactMarkdown from 'react-markdown';

interface MarkdownContentProps {
  content: string;
  className?: string;
}

export function MarkdownContent({ content, className = '' }: MarkdownContentProps) {
  return (
    <div className={`prose-docubuddy ${className}`}>
      <ReactMarkdown>{content}</ReactMarkdown>
    </div>
  );
}
