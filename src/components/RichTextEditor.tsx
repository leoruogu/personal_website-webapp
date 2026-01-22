import { useState, useRef, useEffect } from 'react';

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
}

export function RichTextEditor({ value, onChange, placeholder, rows = 4 }: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [showLinkPrompt, setShowLinkPrompt] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [showFontSize, setShowFontSize] = useState(false);
  const [showLineHeight, setShowLineHeight] = useState(false);
  const [textColor, setTextColor] = useState('#000000');
  const [lineHeight, setLineHeight] = useState<string>('');
  const savedSelection = useRef<Range | null>(null);

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value;
    }
  }, [value]);

  useEffect(() => {
    const handleSelectionChange = () => {
      saveSelection();
    };
    document.addEventListener('selectionchange', handleSelectionChange);
    return () => {
      document.removeEventListener('selectionchange', handleSelectionChange);
    };
  }, []);

  const handleInput = () => {
    if (editorRef.current) {
      const rawHtml = editorRef.current.innerHTML;
      const sanitized = sanitizeHtml(rawHtml);
      if (sanitized !== rawHtml) {
        saveSelection();
        editorRef.current.innerHTML = sanitized;
        restoreSelection();
      }
      onChange(sanitized);
    }
  };

  const saveSelection = () => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0 || !editorRef.current) return;
    const range = selection.getRangeAt(0);
    if (editorRef.current.contains(range.commonAncestorContainer)) {
      savedSelection.current = range.cloneRange();
    }
  };

  const restoreSelection = () => {
    if (!savedSelection.current) return;
    const selection = window.getSelection();
    if (!selection) return;
    selection.removeAllRanges();
    selection.addRange(savedSelection.current);
  };

  const execCommand = (command: string, value?: string) => {
    editorRef.current?.focus();
    restoreSelection();
    document.execCommand(command, false, value);
    handleInput();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    editorRef.current?.focus();
    saveSelection();
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      const br = document.createElement('br');
      range.deleteContents();
      range.insertNode(br);
      range.setStartAfter(br);
      range.collapse(true);
      selection.removeAllRanges();
      selection.addRange(range);
      handleInput();
      return;
    }
    execCommand('insertLineBreak');
  };

  const handleAddLink = () => {
    saveSelection();
    const selection = window.getSelection();
    if (selection && selection.toString()) {
      if (selection.rangeCount > 0) {
        savedSelection.current = selection.getRangeAt(0).cloneRange();
      }
      setShowLinkPrompt(true);
    } else {
      alert('Please select text first to add a link');
    }
  };

  const insertLink = () => {
    if (linkUrl && savedSelection.current) {
      const normalizedUrl = /^https?:\/\//i.test(linkUrl) ? linkUrl : `https://${linkUrl}`;
      restoreSelection();
      execCommand('createLink', normalizedUrl);
      setShowLinkPrompt(false);
      setLinkUrl('');
      savedSelection.current = null;
    }
  };

  const changeFontSize = (size: string) => {
    execCommand('fontSize', size);
    setShowFontSize(false);
  };

  const handleColorChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const nextColor = event.target.value;
    setTextColor(nextColor);
    execCommand('foreColor', nextColor);
  };

  const applyLineHeight = (value: string) => {
    if (!editorRef.current) return;
    const nextValue = value === 'normal' ? '' : value;
    setLineHeight(nextValue);
    saveSelection();

    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      if (!selection.isCollapsed && editorRef.current.contains(range.commonAncestorContainer)) {
        const wrapper = document.createElement('span');
        wrapper.style.lineHeight = value;
        try {
          range.surroundContents(wrapper);
        } catch {
          const contents = range.extractContents();
          wrapper.appendChild(contents);
          range.insertNode(wrapper);
        }
        selection.removeAllRanges();
        const newRange = document.createRange();
        newRange.selectNodeContents(wrapper);
        newRange.collapse(false);
        selection.addRange(newRange);
        handleInput();
        setShowLineHeight(false);
        return;
      }
    }

    editorRef.current.style.lineHeight = value;
    handleInput();
    setShowLineHeight(false);
  };

  const sanitizeHtml = (html: string) => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(`<div>${html}</div>`, 'text/html');
    const container = doc.body.firstElementChild as HTMLElement | null;
    if (!container) return html;

    const allowedTags = new Set(['B', 'I', 'U', 'BR', 'DIV', 'P', 'SPAN', 'A', 'FONT']);

    const sanitizeNode = (node: Node) => {
      if (node.nodeType === Node.ELEMENT_NODE) {
        const element = node as HTMLElement;
        if (!allowedTags.has(element.tagName)) {
          const parent = element.parentNode;
          while (element.firstChild) {
            parent?.insertBefore(element.firstChild, element);
          }
          parent?.removeChild(element);
          return;
        }

        if (element.tagName === 'A') {
          const href = element.getAttribute('href');
          Array.from(element.attributes).forEach((attr) => {
            if (!['href', 'target', 'rel'].includes(attr.name)) {
              element.removeAttribute(attr.name);
            }
          });
          if (href) {
            element.setAttribute('href', href);
          }
        } else if (element.tagName === 'FONT') {
          Array.from(element.attributes).forEach((attr) => {
            if (!['color', 'size'].includes(attr.name)) {
              element.removeAttribute(attr.name);
            }
          });
        } else if (element.tagName === 'SPAN') {
          const color = element.style.color;
          const lineHeightValue = element.style.lineHeight;
          element.removeAttribute('style');
          if (color) {
            element.style.color = color;
          }
          if (lineHeightValue) {
            element.style.lineHeight = lineHeightValue;
          }
        } else {
          Array.from(element.attributes).forEach((attr) => {
            element.removeAttribute(attr.name);
          });
        }
      }

      Array.from(node.childNodes).forEach(sanitizeNode);
    };

    sanitizeNode(container);
    return container.innerHTML;
  };

  return (
    <div className="border-2 border-gray-400">
      {/* Toolbar */}
      <div className="bg-gray-200 border-b-2 border-gray-400 p-1 flex items-center gap-1 flex-wrap">
        <button
          type="button"
          onClick={() => execCommand('bold')}
          onMouseDown={(e) => e.preventDefault()}
          className="px-2 py-1 bg-gray-100 border border-gray-400 hover:bg-white text-xs font-mono"
          title="Bold"
        >
          B
        </button>
        <button
          type="button"
          onClick={() => execCommand('italic')}
          onMouseDown={(e) => e.preventDefault()}
          className="px-2 py-1 bg-gray-100 border border-gray-400 hover:bg-white text-xs font-mono italic"
          title="Italic"
        >
          I
        </button>
        <button
          type="button"
          onClick={() => execCommand('underline')}
          onMouseDown={(e) => e.preventDefault()}
          className="px-2 py-1 bg-gray-100 border border-gray-400 hover:bg-white text-xs font-mono underline"
          title="Underline"
        >
          U
        </button>
        
        <div className="w-px h-4 bg-gray-400 mx-1" />
        
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowFontSize(!showFontSize)}
            onMouseDown={(e) => e.preventDefault()}
            className="px-2 py-1 bg-gray-100 border border-gray-400 hover:bg-white text-xs font-mono"
            title="Font Size"
          >
            SIZE
          </button>
          {showFontSize && (
            <div className="absolute top-full left-0 mt-1 bg-white border-2 border-gray-400 z-10">
              {['1', '2', '3', '4', '5', '6', '7'].map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => changeFontSize(size)}
                  className="block w-full px-3 py-1 text-left hover:bg-gray-200 text-xs font-mono border-b border-gray-300"
                >
                  {size}
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={handleAddLink}
          onMouseDown={(e) => e.preventDefault()}
          className="px-2 py-1 bg-gray-100 border border-gray-400 hover:bg-white text-xs font-mono"
          title="Insert Link"
        >
          LINK
        </button>

        <div className="flex items-center gap-2 px-2 py-1 bg-gray-100 border border-gray-400">
          <span className="text-xs font-mono">COLOR</span>
          <input
            type="color"
            value={textColor}
            onChange={handleColorChange}
            onMouseDown={(e) => e.preventDefault()}
            className="h-4 w-4 border border-gray-400 p-0 bg-transparent"
            aria-label="Text color"
          />
        </div>

        <div className="w-px h-4 bg-gray-400 mx-1" />

        <div className="relative">
          <button
            type="button"
            onClick={() => setShowLineHeight(!showLineHeight)}
            onMouseDown={(e) => e.preventDefault()}
            className="px-2 py-1 bg-gray-100 border border-gray-400 hover:bg-white text-xs font-mono"
            title="Line Height"
          >
            LINE
          </button>
          {showLineHeight && (
            <div className="absolute top-full left-0 mt-1 bg-white border-2 border-gray-400 z-10">
              {['normal', '1', '1.15', '1.3', '1.5', '1.75', '2'].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => applyLineHeight(value)}
                  className="block w-full px-3 py-1 text-left hover:bg-gray-200 text-xs font-mono border-b border-gray-300"
                >
                  {value === 'normal' ? 'Reset' : value}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* List buttons removed per request */}
      </div>

      {/* Editor Area */}
      <div
        ref={editorRef}
        contentEditable
        onInput={handleInput}
        onKeyDown={handleKeyDown}
        onMouseUp={saveSelection}
        onKeyUp={saveSelection}
        className="px-2 py-2 focus:outline-none min-h-[100px] max-h-[400px] overflow-y-auto bg-white"
        style={{ minHeight: `${rows * 1.5}rem`, lineHeight: lineHeight || undefined }}
        data-placeholder={placeholder}
      />

      {/* Link Prompt Modal */}
      {showLinkPrompt && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-white border-2 border-gray-600 max-w-md w-full p-3">
            <div className="bg-gray-300 border border-gray-400 px-2 py-1 mb-3 -m-3 mb-3">
              <span className="font-mono text-xs">INSERT LINK</span>
            </div>
            <label className="block text-xs font-mono mb-1">URL:</label>
            <input
              type="url"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="https://example.com"
              className="w-full px-2 py-1 border-2 border-gray-400 font-mono text-sm mb-3 focus:outline-none focus:border-black"
              autoFocus
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={insertLink}
                className="flex-1 bg-gray-300 border-2 border-gray-600 py-1 font-mono text-xs hover:bg-gray-400"
              >
                INSERT
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowLinkPrompt(false);
                  setLinkUrl('');
                }}
                className="flex-1 bg-gray-100 border-2 border-gray-400 py-1 font-mono text-xs hover:bg-gray-200"
              >
                CANCEL
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        [contentEditable]:empty:before {
          content: attr(data-placeholder);
          color: #a8a29e;
          pointer-events: none;
        }
        [contentEditable] a {
          color: #2563eb;
          text-decoration: none;
        }
      `}</style>
    </div>
  );
}
