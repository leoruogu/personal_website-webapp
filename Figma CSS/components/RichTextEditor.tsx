import { useState, useRef, useEffect } from 'react';
import { Bold, Italic, Underline, Link as LinkIcon, List, Type } from 'lucide-react';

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

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value;
    }
  }, [value]);

  const handleInput = () => {
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const execCommand = (command: string, value?: string) => {
    document.execCommand(command, false, value);
    editorRef.current?.focus();
  };

  const handleAddLink = () => {
    const selection = window.getSelection();
    if (selection && selection.toString()) {
      setShowLinkPrompt(true);
    } else {
      alert('Please select text first to add a link');
    }
  };

  const insertLink = () => {
    if (linkUrl) {
      execCommand('createLink', linkUrl);
      setShowLinkPrompt(false);
      setLinkUrl('');
    }
  };

  const changeFontSize = (size: string) => {
    execCommand('fontSize', size);
    setShowFontSize(false);
  };

  return (
    <div className="border-2 border-gray-400">
      {/* Toolbar */}
      <div className="bg-gray-200 border-b-2 border-gray-400 p-1 flex items-center gap-1 flex-wrap">
        <button
          type="button"
          onClick={() => execCommand('bold')}
          className="px-2 py-1 bg-gray-100 border border-gray-400 hover:bg-white text-xs font-mono"
          title="Bold"
        >
          B
        </button>
        <button
          type="button"
          onClick={() => execCommand('italic')}
          className="px-2 py-1 bg-gray-100 border border-gray-400 hover:bg-white text-xs font-mono italic"
          title="Italic"
        >
          I
        </button>
        <button
          type="button"
          onClick={() => execCommand('underline')}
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
          className="px-2 py-1 bg-gray-100 border border-gray-400 hover:bg-white text-xs font-mono"
          title="Insert Link"
        >
          LINK
        </button>

        <div className="w-px h-4 bg-gray-400 mx-1" />

        <button
          type="button"
          onClick={() => execCommand('insertUnorderedList')}
          className="px-2 py-1 bg-gray-100 border border-gray-400 hover:bg-white text-xs font-mono"
          title="Bullet List"
        >
          UL
        </button>
        <button
          type="button"
          onClick={() => execCommand('insertOrderedList')}
          className="px-2 py-1 bg-gray-100 border border-gray-400 hover:bg-white text-xs font-mono"
          title="Numbered List"
        >
          OL
        </button>
      </div>

      {/* Editor Area */}
      <div
        ref={editorRef}
        contentEditable
        onInput={handleInput}
        className="px-2 py-2 focus:outline-none min-h-[100px] max-h-[400px] overflow-y-auto bg-white"
        style={{ minHeight: `${rows * 1.5}rem` }}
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
      `}</style>
    </div>
  );
}