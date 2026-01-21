import { useState } from 'react';
import { Upload, Link as LinkIcon, X } from 'lucide-react';

interface ImageUploaderProps {
  value: string;
  onChange: (url: string) => void;
  label?: string;
}

export function ImageUploader({ value, onChange, label = 'Image' }: ImageUploaderProps) {
  const [uploadMethod, setUploadMethod] = useState<'url' | 'file' | null>(null);
  const [urlInput, setUrlInput] = useState('');

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onChange(reader.result as string);
        setUploadMethod(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUrlSubmit = () => {
    if (urlInput) {
      onChange(urlInput);
      setUrlInput('');
      setUploadMethod(null);
    }
  };

  const handleRemove = () => {
    onChange('');
    setUrlInput('');
  };

  return (
    <div>
      <label className="block text-xs font-mono mb-1">{label}:</label>
      
      {value ? (
        <div className="relative group">
          <img
            src={value}
            alt="Preview"
            className="w-full h-48 object-cover border-2 border-gray-400"
          />
          <button
            type="button"
            onClick={handleRemove}
            className="absolute top-1 right-1 bg-red-600 text-white px-2 py-1 border border-black opacity-0 group-hover:opacity-100 text-xs font-mono"
          >
            REMOVE
          </button>
        </div>
      ) : (
        <div>
          {!uploadMethod && (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setUploadMethod('file')}
                className="flex-1 px-3 py-2 border-2 border-gray-400 bg-gray-100 hover:bg-gray-200 text-xs font-mono"
              >
                [FILE]
              </button>
              <button
                type="button"
                onClick={() => setUploadMethod('url')}
                className="flex-1 px-3 py-2 border-2 border-gray-400 bg-gray-100 hover:bg-gray-200 text-xs font-mono"
              >
                [URL]
              </button>
            </div>
          )}

          {uploadMethod === 'file' && (
            <div className="space-y-2">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="w-full text-xs border-2 border-gray-400 p-1 bg-white"
              />
              <button
                type="button"
                onClick={() => setUploadMethod(null)}
                className="text-xs font-mono bg-gray-200 border border-gray-400 px-2 py-1 hover:bg-gray-300"
              >
                CANCEL
              </button>
            </div>
          )}

          {uploadMethod === 'url' && (
            <div className="space-y-2">
              <input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://example.com/image.jpg"
                className="w-full px-2 py-1 border-2 border-gray-400 text-sm font-mono focus:outline-none focus:border-black"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleUrlSubmit}
                  className="px-3 py-1 bg-gray-300 border border-gray-600 text-xs font-mono hover:bg-gray-400"
                >
                  ADD
                </button>
                <button
                  type="button"
                  onClick={() => setUploadMethod(null)}
                  className="px-3 py-1 bg-gray-100 border border-gray-400 text-xs font-mono hover:bg-gray-200"
                >
                  CANCEL
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}