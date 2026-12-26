import React, { useRef, useState } from 'react';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { Upload, X, CheckCircle2, AlertCircle } from 'lucide-react';
import { storage } from '../lib/firebase';

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];

interface ImageUploaderProps {
  label: string;
  folder: 'avatars' | 'testimonies' | 'banners';
  subPath?: string;
  currentUrl?: string;
  onUploaded: (url: string) => void;
  aspectHint?: string;
}

export function ImageUploader({
  label,
  folder,
  subPath,
  currentUrl,
  onUploaded,
  aspectHint = 'PNG, JPG, WEBP or GIF up to 5 MB',
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [progress, setProgress] = useState<number>(0);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handlePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError('');
    setSuccess('');
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Only image files (JPG, PNG, WEBP, GIF) are allowed.');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setError('Image must be smaller than 5 MB.');
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const clearSelection = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl('');
    setProgress(0);
    setError('');
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleUpload = () => {
    if (!selectedFile) return;
    setUploading(true);
    setError('');
    setSuccess('');

    const safeName = `${Date.now()}-${selectedFile.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    const storagePath = subPath ? `${folder}/${subPath}/${safeName}` : `${folder}/${safeName}`;
    const storageRef = ref(storage, storagePath);

    const task = uploadBytesResumable(storageRef, selectedFile, {
      contentType: selectedFile.type,
    });

    task.on(
      'state_changed',
      (snap) => {
        setProgress(Math.round((snap.bytesTransferred / snap.totalBytes) * 100));
      },
      (err) => {
        setUploading(false);
        setError(
          err.message.includes('storage/unauthorized')
            ? 'Storage permission denied. Make sure Firebase Storage is enabled and rules allow uploads.'
            : `Upload failed: ${err.message}`,
        );
      },
      async () => {
        try {
          const url = await getDownloadURL(task.snapshot.ref);
          onUploaded(url);
          setUploading(false);
          setSuccess('Photo uploaded and ready.');
          setSelectedFile(null);
          if (previewUrl) URL.revokeObjectURL(previewUrl);
          setPreviewUrl('');
          if (inputRef.current) inputRef.current.value = '';
        } catch {
          setUploading(false);
          setError('Could not retrieve uploaded image URL.');
        }
      },
    );
  };

  const shownUrl = previewUrl || currentUrl || '';

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-[#12101a]">{label}</span>
        <span className="text-xs text-[#5a5468]">{aspectHint}</span>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
        <div className="w-24 h-24 shrink-0 rounded-lg border border-[#e9e6ef] bg-[#f8f7fa] overflow-hidden flex items-center justify-center">
          {shownUrl ? (
            <img
              src={shownUrl}
              alt={label}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          ) : (
            <Upload className="w-5 h-5 text-[#8a8299]" />
          )}
        </div>

        <div className="flex-1 space-y-2.5 w-full">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handlePick}
            className="block w-full text-xs text-[#5a5468] file:mr-3 file:py-2 file:px-3.5 file:rounded-lg file:border file:border-[#e3d7f0] file:bg-[#f5f1fa] file:text-[#4b1d7a] file:font-medium file:cursor-pointer hover:file:bg-[#ece4f5]"
          />

          {selectedFile && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={uploading}
                onClick={handleUpload}
                className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#4b1d7a] rounded-lg hover:bg-[#351159] disabled:opacity-50 transition-colors"
              >
                {uploading ? `Uploading ${progress}%` : 'Upload Previewed Photo'}
              </button>
              {!uploading && (
                <button
                  type="button"
                  onClick={clearSelection}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#5a5468] border border-[#e9e6ef] rounded-lg hover:bg-[#f8f7fa]"
                >
                  <X className="w-3.5 h-3.5" />
                  Cancel
                </button>
              )}
              <span className="text-xs text-[#5a5468] truncate max-w-[180px] tabular-nums">
                {(selectedFile.size / 1024).toFixed(0)} KB
              </span>
            </div>
          )}

          {uploading && (
            <div className="w-full h-1.5 bg-[#f5f1fa] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#4b1d7a] transition-all duration-150"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}

          {error && (
            <p className="text-xs text-red-700 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              {error}
            </p>
          )}
          {success && (
            <p className="text-xs text-emerald-700 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              {success}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
