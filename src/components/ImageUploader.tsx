import { useState } from 'react';
import { supabase } from '../lib/supabase';

interface ImageUploaderProps {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  maxSize?: number;
  quality?: number;
  storageBucket?: string;
  pathPrefix?: string;
  allowUrlUpload?: boolean;
  edgeTable?: "photos" | "fine_arts";
  onUploadComplete?: (urls: { imageUrl: string; thumbnailUrl: string }) => void;
}

export function ImageUploader({
  value,
  onChange,
  label = 'Image',
  maxSize = 2000,
  quality = 0.8,
  storageBucket,
  pathPrefix,
  allowUrlUpload = true,
  edgeTable,
  onUploadComplete
}: ImageUploaderProps) {
  const [uploadMethod, setUploadMethod] = useState<'url' | 'file' | null>(null);
  const [urlInput, setUrlInput] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const compressDataUrl = (dataUrl: string) =>
    new Promise<string>((resolve) => {
      const img = new Image();
      img.onload = () => {
        const { width, height } = img;
        const scale = Math.min(1, maxSize / Math.max(width, height));
        const targetWidth = Math.max(1, Math.round(width * scale));
        const targetHeight = Math.max(1, Math.round(height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
        }
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    });

  const uploadToStorage = async (dataUrl: string, filenameHint: string) => {
    if (!storageBucket) return dataUrl;
    setUploading(true);
    setUploadError('');
    try {
      const blob = await (await fetch(dataUrl)).blob();
      const nameBase =
        typeof crypto !== 'undefined' && 'randomUUID' in crypto
          ? crypto.randomUUID()
          : `${Date.now()}-${filenameHint}`;
      const path = `${pathPrefix ? `${pathPrefix}/` : ''}${nameBase}.jpg`;
      const { error } = await supabase.storage
        .from(storageBucket)
        .upload(path, blob, { contentType: 'image/jpeg', upsert: false });
      if (error) {
        throw error;
      }
      const { data } = supabase.storage.from(storageBucket).getPublicUrl(path);
      return data.publicUrl;
    } finally {
      setUploading(false);
    }
  };

  const uploadToEdge = async (file: File) => {
    if (!edgeTable) return null;
    setUploading(true);
    setUploadError('');
    try {
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token ?? '';
      const formData = new FormData();
      formData.append('file', file);
      formData.append('table', edgeTable);
      const response = await fetch('/functions/v1/upload-photo', {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        body: formData
      });
      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || `Upload failed (${response.status})`);
      }
      const payload = await response.json();
      if (!payload?.imageUrl || !payload?.thumbnailUrl) {
        throw new Error('Upload response missing URLs.');
      }
      return payload;
    } finally {
      setUploading(false);
    }
  };

  const dataUrlToFile = (dataUrl: string, filename: string) => {
    const [meta, base64] = dataUrl.split(",");
    const match = /data:(.+);base64/.exec(meta || "");
    const mime = match?.[1] || "image/jpeg";
    const binary = atob(base64 || "");
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new File([bytes], filename, { type: mime });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        try {
          const raw = String(reader.result ?? '');
          const compressed = await compressDataUrl(raw);
          if (edgeTable) {
            const normalizedFile = dataUrlToFile(
              compressed,
              file.name.replace(/\.[^/.]+$/, '') + '.jpg'
            );
            const result = await uploadToEdge(normalizedFile);
            if (result) {
              onChange(result.imageUrl);
              onUploadComplete?.({ imageUrl: result.imageUrl, thumbnailUrl: result.thumbnailUrl });
            }
          } else {
            const resultUrl = await uploadToStorage(compressed, file.name);
            onChange(resultUrl);
          }
        } catch (err: any) {
          const message = err?.message ?? String(err);
          setUploadError(edgeTable ? `Edge upload failed: ${message}` : message);
        }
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
                disabled={uploading}
              >
                {uploading ? '[UPLOADING...]' : '[FILE]'}
              </button>
              {allowUrlUpload ? (
                <button
                  type="button"
                  onClick={() => setUploadMethod('url')}
                  className="flex-1 px-3 py-2 border-2 border-gray-400 bg-gray-100 hover:bg-gray-200 text-xs font-mono"
                  disabled={uploading}
                >
                  [URL]
                </button>
              ) : null}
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
              {uploadError ? (
                <div className="text-xs font-mono text-red-600">
                  {uploadError}
                </div>
              ) : null}
              <button
                type="button"
                onClick={() => setUploadMethod(null)}
                className="text-xs font-mono bg-gray-200 border border-gray-400 px-2 py-1 hover:bg-gray-300"
                disabled={uploading}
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
                  disabled={uploading}
                >
                  ADD
                </button>
                <button
                  type="button"
                  onClick={() => setUploadMethod(null)}
                  className="px-3 py-1 bg-gray-100 border border-gray-400 text-xs font-mono hover:bg-gray-200"
                  disabled={uploading}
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
