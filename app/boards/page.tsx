'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { Navbar, Footer } from '@/components/layout';
import { BoardCard, BoardGrid } from '@/components/boards';
import { Button } from '@/components/ui';
import { useAuth } from '@/lib/hooks/useAuth';
import { createClient } from '@/lib/supabase/client';
import type { Board } from '@/lib/types';
import { Loader2 } from 'lucide-react';

export default function BoardsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const supabase = createClient();

  const [boards, setBoards] = useState<Board[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    if (user) {
      fetchBoards();
    }
  }, [user, authLoading, router]);

  const fetchBoards = async () => {
    if (!user) return;

    setLoading(true);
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
    setLoading(false);
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-lavender animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-2xl font-bold text-[var(--color-text)]">My Boards</h1>
            <Link href="/boards/create">
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Create Board
              </Button>
            </Link>
          </div>

          {loading ? (
            <div className="flex items-center justify-center h-64">
              <Loader2 className="w-8 h-8 text-lavender animate-spin" />
            </div>
          ) : boards.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-center">
              <h2 className="text-xl font-medium text-[var(--color-text)] mb-2">
                No boards yet
              </h2>
              <p className="text-[var(--color-text-secondary)] mb-4">
                Create your first board to start organizing your pins
              </p>
              <Link href="/boards/create">
                <Button>Create your first board</Button>
              </Link>
            </div>
          ) : (
            <BoardGrid>
              {boards.map((board) => (
                <BoardCard key={board.id} board={board} showEdit />
              ))}
            </BoardGrid>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
