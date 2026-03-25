'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Upload, Image as ImageIcon, X, Globe, Lock } from 'lucide-react';
import { Button, Input, Textarea } from '@/components/ui';
import { useAuth } from '@/lib/hooks/useAuth';
import { createClient } from '@/lib/supabase/client';
import { cn } from '@/lib/utils';

export function CreateBoardForm() {
  const { user } = useAuth();
  const router = useRouter();
  const supabase = createClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [coverImage, setCoverImage] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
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
    const fileName = `${user.id}/covers/${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('covers')
      .upload(fileName, file);

    if (uploadError) {
      setError('Failed to upload image');
      setUploading(false);
      return;
    }

    const { data: { publicUrl } } = supabase.storage
      .from('covers')
      .getPublicUrl(fileName);

    setCoverImage(publicUrl);
    setUploading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (!title.trim()) {
      setError('Please enter a board title');
      return;
    }

    setSubmitting(true);
    setError(null);

    const { data, error: insertError } = await supabase
      .from('boards')
      .insert({
        user_id: user.id,
        title: title.trim(),
        description: description.trim() || null,
        is_public: isPublic,
        cover_image: coverImage,
      })
      .select()
      .single();

    if (insertError) {
      setError('Failed to create board');
      setSubmitting(false);
      return;
    }

    router.push(`/boards/${data.id}`);
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-[var(--color-text)]">Create Board</h1>

      <div className="space-y-4">
        <Input
          label="Title"
          placeholder="e.g., Travel Inspiration"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <Textarea
          label="Description (optional)"
          placeholder="What's this board about?"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
        />

        <div>
          <label className="block text-sm font-medium text-[var(--color-text)] mb-2">
            Cover Image (optional)
          </label>
          <div 
            className={cn(
              'relative border-2 border-dashed border-[var(--color-border)] rounded-lg p-8',
              'flex flex-col items-center justify-center gap-4',
              'hover:border-lavender transition-colors cursor-pointer'
            )}
            onClick={() => fileInputRef.current?.click()}
          >
            {coverImage ? (
              <div className="relative w-full">
                <img
                  src={coverImage}
                  alt="Cover preview"
                  className="w-full h-32 object-cover rounded"
                />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setCoverImage(null);
                  }}
                  className="absolute top-2 right-2 p-2 bg-black/50 rounded-full text-white hover:bg-black/70"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <>
                <Upload className="w-8 h-8 text-[var(--color-text-secondary)]" />
                <div className="text-center">
                  <p className="text-sm text-[var(--color-text)]">Click to upload</p>
                  <p className="text-xs text-[var(--color-text-secondary)]">
                    PNG, JPG up to 5MB
                  </p>
                </div>
              </>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
          />
          {uploading && (
            <p className="text-sm text-[var(--color-text-secondary)] mt-2">
              Uploading...
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-[var(--color-text)] mb-2">
            Visibility
          </label>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setIsPublic(true)}
              className={cn(
                'flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg border transition-all',
                isPublic
                  ? 'border-lavender bg-lavender/10 text-[var(--color-text)]'
                  : 'border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-lavender/50'
              )}
            >
              <Globe className="w-4 h-4" />
              Public
            </button>
            <button
              type="button"
              onClick={() => setIsPublic(false)}
              className={cn(
                'flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg border transition-all',
                !isPublic
                  ? 'border-lavender bg-lavender/10 text-[var(--color-text)]'
                  : 'border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-lavender/50'
              )}
            >
              <Lock className="w-4 h-4" />
              Private
            </button>
          </div>
        </div>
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
          disabled={!title.trim() || submitting}
          className="flex-1"
        >
          {submitting ? 'Creating...' : 'Create Board'}
        </Button>
      </div>
    </form>
  );
}
