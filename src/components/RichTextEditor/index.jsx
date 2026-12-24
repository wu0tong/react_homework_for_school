/**
 * components/RichTextEditor/index.jsx
 * 轻量富文本编辑器（Markdown 工具栏 + 实时预览）：
 *   - 工具栏按钮可在光标位置插入加粗、斜体、标题、列表、引用、代码块、链接、表格等格式
 *   - 右侧“预览”页签使用 PostContent 实时渲染最终效果
 *   - value / onChange 受控，可直接放进 Ant Design Form.Item
 */
import { useRef, useState } from 'react';
import { Button, Input, Segmented, Space, Tooltip } from 'antd';
import {
  BoldOutlined,
  CodeOutlined,
  ItalicOutlined,
  LinkOutlined,
  OrderedListOutlined,
  TableOutlined,
  UnorderedListOutlined,
} from '@ant-design/icons';
import PostContent from '../PostContent';
import './index.css';

const { TextArea } = Input;

export default function RichTextEditor({ value = '', onChange, placeholder }) {
  const [mode, setMode] = useState('edit');
  const textareaRef = useRef(null);
  const text = typeof value === 'string' ? value : '';

  const emit = (next) => {
    if (onChange) onChange(next);
  };

  const getTextarea = () =>
    textareaRef.current?.resizableTextArea?.textArea || textareaRef.current?.input || null;

  /** 在光标处插入文本；若选中了文字则用 before/after 包裹选区 */
  const insertAtCursor = (before, after = '', placeholderText = '') => {
    const el = getTextarea();
    if (!el) {
      emit(text + before + placeholderText + after);
      return;
    }
    const start = el.selectionStart ?? text.length;
    const end = el.selectionEnd ?? text.length;
    const selected = text.slice(start, end) || placeholderText;
    const next = text.slice(0, start) + before + selected + after + text.slice(end);
    emit(next);
    const cursorStart = start + before.length;
    const cursorEnd = cursorStart + selected.length;
    setTimeout(() => {
      if (!getTextarea()) return;
      el.focus();
      el.setSelectionRange(cursorStart, cursorEnd);
    }, 0);
  };

  /** 在光标所在行的行首插入前缀（标题、列表、引用） */
  const prefixLine = (prefix) => {
    const el = getTextarea();
    if (!el) {
      emit(`${text}\n${prefix}`);
      return;
    }
    const start = el.selectionStart ?? text.length;
    const lineStart = text.lastIndexOf('\n', start - 1) + 1;
    let lineEnd = text.indexOf('\n', start);
    if (lineEnd === -1) lineEnd = text.length;
    const currentLine = text.slice(lineStart, lineEnd);
    const stripped = currentLine.replace(/^(#{1,6}\s|>\s|-\s|\d+\.\s)/, '');
    const next = `${text.slice(0, lineStart)}${prefix}${stripped}${text.slice(lineEnd)}`;
    emit(next);
    const cursor = lineStart + prefix.length + (start - lineStart);
    setTimeout(() => {
      if (!getTextarea()) return;
      el.focus();
      el.setSelectionRange(cursor, cursor);
    }, 0);
  };

  const tools = [
    {
      key: 'bold',
      label: '加粗',
      icon: <BoldOutlined />,
      run: () => insertAtCursor('**', '**', '加粗文字'),
    },
    {
      key: 'italic',
      label: '斜体',
      icon: <ItalicOutlined />,
      run: () => insertAtCursor('*', '*', '斜体文字'),
    },
    {
      key: 'h2',
      label: '二级标题',
      icon: <span className="tool-text">H2</span>,
      run: () => prefixLine('## '),
    },
    {
      key: 'h3',
      label: '三级标题',
      icon: <span className="tool-text">H3</span>,
      run: () => prefixLine('### '),
    },
    {
      key: 'ul',
      label: '无序列表',
      icon: <UnorderedListOutlined />,
      run: () => prefixLine('- '),
    },
    {
      key: 'ol',
      label: '有序列表',
      icon: <OrderedListOutlined />,
      run: () => prefixLine('1. '),
    },
    {
      key: 'quote',
      label: '引用',
      icon: <span className="tool-text">“ ”</span>,
      run: () => prefixLine('> '),
    },
    {
      key: 'code',
      label: '行内代码',
      icon: <CodeOutlined />,
      run: () => insertAtCursor('`', '`', 'code'),
    },
    {
      key: 'codeblock',
      label: '代码块',
      icon: <span className="tool-text">{'{ }'}</span>,
      run: () => insertAtCursor('\n```js\n', '\n```\n', '// 在这里写代码'),
    },
    {
      key: 'link',
      label: '链接',
      icon: <LinkOutlined />,
      run: () => insertAtCursor('[', '](https://example.com)', '链接文字'),
    },
    {
      key: 'table',
      label: '表格',
      icon: <TableOutlined />,
      run: () =>
        insertAtCursor(
          '\n| 列1 | 列2 |\n| --- | --- |\n| 内容 | 内容 |\n',
          '',
          ''
        ),
    },
    {
      key: 'hr',
      label: '分割线',
      icon: <span className="tool-text">—</span>,
      run: () => insertAtCursor('\n---\n', '', ''),
    },
  ];

  return (
    <div className="rte">
      <div className="rte-toolbar">
        <Space size={2} wrap>
          {tools.map((tool) => (
            <Tooltip key={tool.key} title={tool.label}>
              <Button
                type="text"
                size="small"
                icon={tool.icon}
                onClick={tool.run}
                disabled={mode !== 'edit'}
                aria-label={tool.label}
              />
            </Tooltip>
          ))}
        </Space>
        <Segmented
          size="small"
          value={mode}
          onChange={setMode}
          options={[
            { label: '编辑', value: 'edit' },
            { label: '预览', value: 'preview' },
          ]}
        />
      </div>

      {mode === 'edit' ? (
        <TextArea
          ref={textareaRef}
          value={text}
          onChange={(e) => emit(e.target.value)}
          placeholder={placeholder || '在这里撰写正文，支持 Markdown 语法……'}
          autoSize={{ minRows: 14, maxRows: 26 }}
          className="rte-textarea"
        />
      ) : (
        <div className="rte-preview">
          <PostContent content={text} />
        </div>
      )}

      <div className="rte-footer">
        支持 Markdown：**加粗**、*斜体*、## 标题、- 列表、&gt; 引用、```代码块```、表格等，切换“预览”可查看排版效果
      </div>
    </div>
  );
}
