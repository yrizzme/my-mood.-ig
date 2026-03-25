'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Navbar, Footer } from '@/components/layout';
import { PinCard, PinGrid, PinModal } from '@/components/pins';
import { CreatePinForm } from '@/components/pins/CreatePinForm';
import { useAuth } from '@/lib/hooks/useAuth';
import { createClient } from '@/lib/supabase/client';
import type { Pin, Board } from '@/lib/types';
import { Loader2 } from 'lucide-react';

export default function HomePage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const supabase = createClient();

  const [pins, setPins] = useState<Pin[]>([]);
  const [boards, setBoards] = useState<Board[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);
  
  const [selectedPin, setSelectedPin] = useState<Pin | null>(null);
  const [showCreatePin, setShowCreatePin] = useState(false);
  
  const loadMoreRef = useRef<HTMLDivElement>(null);

  const fetchPins = useCallback(async (pageNum: number, reset = false) => {
    if (pageNum === 1) setLoading(true);
    else setLoadingMore(true);

    const limit = 20;
    const from = (pageNum - 1) * limit;
    const to = from + limit - 1;

    const { data, error } = await supabase
      .from('pins')
      .select(`
        *,
        user:users(*),
        board:boards(*),
        _count:likes(count)
      `)
      .is('board.is_public', true)
      .order('created_at', { ascending: false })
      .range(from, to);

    if (!error && data) {
      const pinsWithLikes = await Promise.all(
        data.map(async (pin) => {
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

      if (reset) {
        setPins(pinsWithLikes);
      } else {
        setPins((prev) => [...prev, ...pinsWithLikes]);
      }
      setHasMore(data.length === limit);
    }

    if (pageNum === 1) setLoading(false);
    setLoadingMore(false);
  }, [user, supabase]);

  const fetchBoards = useCallback(async () => {
    if (!user) return;

    const { data } = await supabase
      .from('boards')
      .select(`
        *,
        _count:pins(count)
      `)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (data) {
      setBoards(data);
    }
  }, [user, supabase]);

  useEffect(() => {
    fetchPins(1);
  }, [fetchPins]);

  useEffect(() => {
    if (user) {
      fetchBoards();
    }
  }, [user, fetchBoards]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loadingMore && !loading) {
          const nextPage = page + 1;
          setPage(nextPage);
          fetchPins(nextPage);
        }
      },
      { threshold: 0.1 }
    );

    if (loadMoreRef.current) {
      observer.observe(loadMoreRef.current);
    }

    return () => observer.disconnect();
  }, [hasMore, loadingMore, loading, page, fetchPins]);

  useEffect(() => {
    if (!authLoading && !user) {
      // Continue showing public pins even without auth
    }
  }, [authLoading, user]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <Loader2 className="w-8 h-8 text-lavender animate-spin" />
            </div>
          ) : pins.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-center">
              <h2 className="text-xl font-medium text-[var(--color-text)] mb-2">
                No pins yet
              </h2>
              <p className="text-[var(--color-text-secondary)] mb-4">
                Be the first to share something inspiring!
              </p>
              {user && (
                <button
                  onClick={() => setShowCreatePin(true)}
                  className="btn-primary"
                >
                  Create your first pin
                </button>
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

          {loadingMore && (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 text-lavender animate-spin" />
            </div>
          )}

          <div ref={loadMoreRef} className="h-4" />
        </div>
      </main>

      <Footer />

      <PinModal
        pin={selectedPin}
        isOpen={!!selectedPin}
        onClose={() => setSelectedPin(null)}
      />

      {showCreatePin && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm overflow-auto">
          <div className="min-h-screen py-8 px-4">
            <div className="max-w-xl mx-auto bg-[var(--color-bg)] rounded-lg p-6">
              <CreatePinForm boards={boards} />
              <button
                onClick={() => setShowCreatePin(false)}
                className="mt-4 w-full btn-secondary"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
