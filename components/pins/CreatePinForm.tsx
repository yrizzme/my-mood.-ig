'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Upload, Link, Image as ImageIcon, X } from 'lucide-react';
import { Button, Input, Textarea } from '@/components/ui';
import { useAuth } from '@/lib/hooks/useAuth';
import { createClient } from '@/lib/supabase/client';
import { isValidUrl } from '@/lib/utils';
import type { Board } from '@/lib/types';

interface CreatePinFormProps {
  boards?: Board[];
}

export function CreatePinForm({ boards }: CreatePinFormProps) {
  const { user } = useAuth();
  const router = useRouter();
  const supabase = createClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [imageUrl, setImageUrl] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [description, setDescription] = useState('');
  const [link, setLink] = useState('');
  const [selectedBoardId, setSelectedBoardId] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select an image file');
      return;
    }

    setUploading(true);
    setError(null);

    const fileExt = file.name.split('.').pop();
    const fileName = `${user.id}/${Date.now()}.${fileExt}`;

    const { data, error: uploadError } = await supabase.storage
      .from('pins')
      .upload(fileName, file);

    if (uploadError) {
      setError('Failed to upload image');
      setUploading(false);
      return;
    }

    const { data: { publicUrl } } = supabase.storage
      .from('pins')
      .getPublicUrl(fileName);

    setImageUrl(publicUrl);
    setImagePreview(publicUrl);
    setUploading(false);
  };

  const handleUrlSubmit = () => {
    if (!isValidUrl(imageUrl)) {
      setError('Please enter a valid URL');
      return;
    }
    setImagePreview(imageUrl);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !imageUrl) return;

    if (!selectedBoardId) {
      setError('Please select a board');
      return;
    }

    setSubmitting(true);
    setError(null);

    const { error: insertError } = await supabase
      .from('pins')
      .insert({
        user_id: user.id,
        board_id: selectedBoardId,
        image_url: imageUrl,
        description: description || null,
        link: link || null,
      });

    if (insertError) {
      setError('Failed to create pin');
      setSubmitting(false);
      return;
    }

    router.push(`/boards/${selectedBoardId}`);
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-[var(--color-text)]">Create Pin</h1>

      <div className="space-y-4">
        <div className="flex gap-2">
          <Button
            type="button"
            variant={imagePreview ? 'secondary' : 'primary'}
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="flex-1"
          >
            <Upload className="w-4 h-4 mr-2" />
            Upload Image
          </Button>
          <div className="flex-1 flex gap-2">
            <Input
              type="url"
              placeholder="Or paste image URL"
              value={imageUrl}
              onChange={(e) => {
                setImageUrl(e.target.value);
                setImagePreview(null);
              }}
              className="flex-1"
            />
            <Button
              type="button"
              variant="secondary"
              onClick={handleUrlSubmit}
              disabled={!imageUrl}
            >
              <Link className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          className="hidden"
        />

        {imagePreview && (
          <div className="relative rounded-lg overflow-hidden bg-[var(--color-border)]">
            <img
              src={imagePreview}
              alt="Preview"
              className="w-full max-h-80 object-contain"
            />
            <button
              type="button"
              onClick={() => {
                setImagePreview(null);
                setImageUrl('');
              }}
              className="absolute top-2 right-2 p-2 bg-black/50 rounded-full text-white hover:bg-black/70 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {uploading && (
          <div className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]">
            <div className="w-4 h-4 border-2 border-lavender border-t-transparent rounded-full animate-spin" />
            Uploading...
          </div>
        )}
      </div>

      <Textarea
        label="Description"
        placeholder="Add a description..."
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        rows={3}
      />

      <Input
        label="Link (optional)"
        type="url"
        placeholder="https://example.com"
        value={link}
        onChange={(e) => setLink(e.target.value)}
      />

      <div>
        <label className="block text-sm font-medium text-[var(--color-text)] mb-2">
          Board
        </label>
        <select
          value={selectedBoardId}
          onChange={(e) => setSelectedBoardId(e.target.value)}
          className="w-full px-4 py-3 rounded border border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-text)] focus:outline-none focus:border-lavender focus:ring-1 focus:ring-lavender"
          required
        >
          <option value="">Select a board</option>
          {boards?.map((board) => (
            <option key={board.id} value={board.id}>
              {board.title}
            </option>
          ))}
          <option value="__new__">+ Create new board</option>
        </select>
      </div>

      {error && (
        <p className="text-sm text-red-500">{error}</p>
      )}

      <div className="flex gap-4">
        <Button
          type="button"
          variant="secondary"
          onClick={() => router.back()}
          className="flex-1"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={!imagePreview || !selectedBoardId || submitting}
          className="flex-1"
        >
          {submitting ? 'Creating...' : 'Create Pin'}
        </Button>
      </div>
    </form>
  );
}
