import { memo } from 'react';
import Markdown from 'react-markdown';
import remarkBreaks from 'remark-breaks';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';

type Props = { children: string; links?: boolean };

export default memo(function AssistantMarkdown({ children, links = true }: Props) {
  return (
    <div className="ai-markdown">
      <Markdown
        skipHtml
        remarkPlugins={[remarkGfm, remarkMath, remarkBreaks]}
        rehypePlugins={[[rehypeKatex, { maxSize: 10, trust: false }]]}
        components={{
          img: ({ alt }) => alt || null,
          a: ({ href, children }) => {
            if (!links || !href || !/^https?:\/\//i.test(href)) return <>{children}</>;
            return <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
          },
          table: ({ children }) => <div className="ai-table"><table>{children}</table></div>,
        }}
      >
        {children}
      </Markdown>
    </div>
  );
});
