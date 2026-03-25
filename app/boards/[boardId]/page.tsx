'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Settings, Lock, Globe, Edit2, Trash2 } from 'lucide-react';
import { Navbar, Footer } from '@/components/layout';
import { PinCard, PinGrid, PinModal } from '@/components/pins';
import { Button, Modal } from '@/components/ui';
import { useAuth } from '@/lib/hooks/useAuth';
import { createClient } from '@/lib/supabase/client';
import type { Board, Pin } from '@/lib/types';
import { Loader2 } from 'lucide-react';

export default function BoardDetailPage({ params }: { params: Promise<{ boardId: string }> }) {
  const { boardId } = use(params);
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const supabase = createClient();

  const [board, setBoard] = useState<Board | null>(null);
  const [pins, setPins] = useState<Pin[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPin, setSelectedPin] = useState<Pin | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (boardId) {
      fetchBoard();
    }
  }, [boardId]);

  const fetchBoard = async () => {
    setLoading(true);

    const { data: boardData, error: boardError } = await supabase
      .from('boards')
      .select(`
        *,
        user:users(*)
      `)
      .eq('id', boardId)
      .single();

    if (boardError || !boardData) {
      router.push('/');
      return;
    }

    if (!boardData.is_public && boardData.user_id !== user?.id) {
      router.push('/');
      return;
    }

    setBoard(boardData);

    const { data: pinsData } = await supabase
      .from('pins')
      .select(`
        *,
        user:users(*),
        board:boards(*),
        _count:likes(count)
      `)
      .eq('board_id', boardId)
      .order('created_at', { ascending: false });

    if (pinsData) {
      const pinsWithLikes = await Promise.all(
        pinsData.map(async (pin) => {
          let is_liked = false;
          if (user) {
            const { data: likeData } = await supabase
              .from('likes')
              .select('id')
              .eq('user_id', user.id)
              .eq('pin_id', pin.id)
              .single();
            is_liked = !!likeData;
          }
          return { ...pin, is_liked };
        })
      );
      setPins(pinsWithLikes);
    }

    setLoading(false);
  };

  const handleDeleteBoard = async () => {
    if (!board) return;

    setDeleting(true);
    const { error } = await supabase
      .from('boards')
      .delete()
      .eq('id', board.id);

    if (!error) {
      router.push('/boards');
    }
    setDeleting(false);
  };

  const isOwner = user?.id === board?.user_id;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-lavender animate-spin" />
      </div>
    );
  }

  if (!board) {
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <Link 
              href="/boards"
              className="inline-flex items-center gap-2 text-sm text-[var(--color-text-secondary)] hover:text-lavender transition-colors mb-4"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to boards
            </Link>

            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-3xl font-bold text-[var(--color-text)]">
                    {board.title}
                  </h1>
                  {!board.is_public && (
                    <Lock className="w-5 h-5 text-[var(--color-text-secondary)]" />
                  )}
                </div>
                {board.description && (
                  <p className="text-[var(--color-text-secondary)] max-w-2xl">
                    {board.description}
                  </p>
                )}
                {board.user && (
                  <Link 
                    href={`/profile/${board.user.username}`}
                    className="inline-flex items-center gap-2 mt-3 text-sm text-[var(--color-text-secondary)] hover:text-lavender transition-colors"
                  >
                    by {board.user.username}
                  </Link>
                )}
              </div>

              {isOwner && (
                <div className="flex items-center gap-2">
                  <Link href={`/boards/${board.id}/edit`}>
                    <Button variant="ghost" size="sm">
                      <Edit2 className="w-4 h-4" />
                    </Button>
                  </Link>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => setShowDeleteModal(true)}
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </Button>
                </div>
              )}
            </div>
          </div>

          {pins.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-center">
              <h2 className="text-xl font-medium text-[var(--color-text)] mb-2">
                No pins in this board yet
              </h2>
              <p className="text-[var(--color-text-secondary)] mb-4">
                Start adding pins to this board!
              </p>
              {isOwner && (
                <Link href="/pins/create">
                  <Button>Create a pin</Button>
                </Link>
              )}
            </div>
          ) : (
            <PinGrid>
              {pins.map((pin) => (
                <PinCard
                  key={pin.id}
                  pin={pin}
                  onClick={() => setSelectedPin(pin)}
                  isLiked={pin.is_liked}
                />
              ))}
            </PinGrid>
          )}
        </div>
      </main>

      <Footer />

      <PinModal
        pin={selectedPin}
        isOpen={!!selectedPin}
        onClose={() => setSelectedPin(null)}
      />

      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
      >
        <div className="p-6">
          <h2 className="text-xl font-bold text-[var(--color-text)] mb-4">
            Delete Board
          </h2>
          <p className="text-[var(--color-text-secondary)] mb-6">
            Are you sure you want to delete "{board.title}"? This action cannot be undone.
          </p>
          <div className="flex gap-4">
            <Button
              variant="secondary"
              onClick={() => setShowDeleteModal(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleDeleteBoard}
              disabled={deleting}
              className="flex-1 bg-red-500 hover:bg-red-600"
            >
              {deleting ? 'Deleting...' : 'Delete'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
