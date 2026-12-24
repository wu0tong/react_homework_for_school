/**
 * components/PostContent/index.jsx
 * 文章正文渲染组件：使用 react-markdown 把 Markdown 内容渲染为带格式的 HTML
 * （支持标题、列表、表格、代码块、引用、链接、图片等格式）
 */
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import './index.css';

export default function PostContent({ content }) {
  return (
    <div className="post-content">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ node, ...props }) => (
            <a {...props} target="_blank" rel="noopener noreferrer" />
          ),
        }}
      >
        {content || '（暂无正文内容）'}
      </ReactMarkdown>
    </div>
  );
}
