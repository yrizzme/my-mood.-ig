'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Settings, UserPlus, UserMinus } from 'lucide-react';
import { Navbar, Footer } from '@/components/layout';
import { PinCard, PinGrid, PinModal } from '@/components/pins';
import { BoardCard, BoardGrid } from '@/components/boards';
import { Avatar, Button } from '@/components/ui';
import { useAuth } from '@/lib/hooks/useAuth';
import { createClient } from '@/lib/supabase/client';
import type { User, Board, Pin, Follow } from '@/lib/types';
import { formatNumber, cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

type Tab = 'pins' | 'boards' | 'liked';

export default function ProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = use(params);
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const supabase = createClient();

  const [profile, setProfile] = useState<User | null>(null);
  const [boards, setBoards] = useState<Board[]>([]);
  const [pins, setPins] = useState<Pin[]>([]);
  const [likedPins, setLikedPins] = useState<Pin[]>([]);
  const [followers, setFollowers] = useState<Follow[]>([]);
  const [following, setFollowing] = useState<Follow[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>('pins');
  const [selectedPin, setSelectedPin] = useState<Pin | null>(null);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followersCount, setFollowersCount] = useState(0);

  const isOwnProfile = user?.username === username;

  useEffect(() => {
    if (username) {
      fetchProfile();
    }
  }, [username]);

  const fetchProfile = async () => {
    setLoading(true);

    const { data: userData, error } = await supabase
      .from('users')
      .select('*')
      .eq('username', username)
      .single();

    if (error || !userData) {
      router.push('/');
      return;
    }

    setProfile(userData as User);

    const [boardsRes, pinsRes, followersRes, followingRes] = await Promise.all([
      supabase
        .from('boards')
        .select('*, _count:pins(count)')
        .eq('user_id', userData.id)
        .eq('is_public', true)
        .order('created_at', { ascending: false }),
      supabase
        .from('pins')
        .select('*, user:users(*), board:boards(*), _count:likes(count)')
        .eq('user_id', userData.id)
        .order('created_at', { ascending: false }),
      supabase
        .from('follows')
        .select('*')
        .eq('following_id', userData.id),
      supabase
        .from('follows')
        .select('*')
        .eq('follower_id', userData.id),
    ]);

    if (boardsRes.data) setBoards(boardsRes.data);
    if (pinsRes.data) setPins(pinsRes.data);
    if (followersRes.data) {
      setFollowers(followersRes.data);
      setFollowersCount(followersRes.data.length);
    }
    if (followingRes.data) setFollowing(followingRes.data);

    if (user && user.id !== userData.id) {
      const { data: followData } = await supabase
        .from('follows')
        .select('id')
        .eq('follower_id', user.id)
        .eq('following_id', userData.id)
        .single();
      setIsFollowing(!!followData);
    }

    if (user) {
      const likedPinsRes = await supabase
        .from('likes')
        .select('pin:pins(*, user:users(*), board:boards(*), _count:likes(count))')
        .eq('user_id', userData.id);

      if (likedPinsRes.data) {
        setLikedPins(likedPinsRes.data.map(l => l.pin).filter(Boolean));
      }
    }

    setLoading(false);
  };

  const handleFollow = async () => {
    if (!user || !profile) return;

    if (isFollowing) {
      await supabase
        .from('follows')
        .delete()
        .eq('follower_id', user.id)
        .eq('following_id', profile.id);
      setFollowersCount((prev) => prev - 1);
    } else {
      await supabase
        .from('follows')
        .insert({ follower_id: user.id, following_id: profile.id });
      setFollowersCount((prev) => prev + 1);
    }
    setIsFollowing(!isFollowing);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-lavender animate-spin" />
      </div>
    );
  }

  if (!profile) {
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 mb-8">
            <Avatar src={profile.avatar} alt={profile.username} size="xl" />
            
            <div className="flex-1 text-center sm:text-left">
              <div className="flex flex-col sm:flex-row items-center gap-4 mb-4">
                <h1 className="text-2xl font-bold text-[var(--color-text)]">
                  {profile.username}
                </h1>
                
                {isOwnProfile ? (
                  <Link href="/settings">
                    <Button variant="secondary" size="sm">
                      <Settings className="w-4 h-4 mr-2" />
                      Edit profile
                    </Button>
                  </Link>
                ) : user ? (
                  <Button
                    variant={isFollowing ? 'secondary' : 'primary'}
                    size="sm"
                    onClick={handleFollow}
                  >
                    {isFollowing ? (
                      <>
                        <UserMinus className="w-4 h-4 mr-2" />
                        Following
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-4 h-4 mr-2" />
                        Follow
                      </>
                    )}
                  </Button>
                ) : (
                  <Link href="/login">
                    <Button size="sm">Follow</Button>
                  </Link>
                )}
              </div>

              <div className="flex items-center justify-center sm:justify-start gap-6 text-sm text-[var(--color-text-secondary)] mb-4">
                <span>
                  <strong className="text-[var(--color-text)]">{formatNumber(pins.length)}</strong> pins
                </span>
                <span>
                  <strong className="text-[var(--color-text)]">{formatNumber(followersCount)}</strong> followers
                </span>
                <span>
                  <strong className="text-[var(--color-text)]">{formatNumber(following.length)}</strong> following
                </span>
              </div>

              {profile.bio && (
                <p className="text-[var(--color-text)] max-w-xl">
                  {profile.bio}
                </p>
              )}

              <div className="flex items-center justify-center sm:justify-start gap-4 mt-3">
                {profile.website && (
                  <a
                    href={profile.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-lavender hover:underline"
                  >
                    Website
                  </a>
                )}
                {profile.twitter && (
                  <a
                    href={`https://twitter.com/${profile.twitter}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-lavender hover:underline"
                  >
                    Twitter
                  </a>
                )}
                {profile.instagram && (
                  <a
                    href={`https://instagram.com/${profile.instagram}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-lavender hover:underline"
                  >
                    Instagram
                  </a>
                )}
              </div>
            </div>
          </div>

          <div className="border-b border-[var(--color-border)] mb-6">
            <div className="flex gap-8">
              {(['pins', 'boards', 'liked'] as Tab[]).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={cn(
                    'pb-3 text-sm font-medium capitalize transition-colors relative',
                    activeTab === tab
                      ? 'text-[var(--color-text)]'
                      : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text)]'
                  )}
                >
                  {tab}
                  {activeTab === tab && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-lavender" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {activeTab === 'pins' && (
            pins.length === 0 ? (
              <EmptyState message="No pins yet" />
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
            )
          )}

          {activeTab === 'boards' && (
            boards.length === 0 ? (
              <EmptyState message="No boards yet" />
            ) : (
              <BoardGrid>
                {boards.map((board) => (
                  <BoardCard key={board.id} board={board} />
                ))}
              </BoardGrid>
            )
          )}

          {activeTab === 'liked' && (
            !user ? (
              <EmptyState 
                message="Sign in to see liked pins" 
                action={{ label: 'Log in', href: '/login' }}
              />
            ) : likedPins.length === 0 ? (
              <EmptyState message="No liked pins yet" />
            ) : (
              <PinGrid>
                {likedPins.map((pin) => (
                  <PinCard
                    key={pin.id}
                    pin={pin}
                    onClick={() => setSelectedPin(pin)}
                    isLiked
                  />
                ))}
              </PinGrid>
            )
          )}
        </div>
      </main>

      <Footer />

      <PinModal
        pin={selectedPin}
        isOpen={!!selectedPin}
        onClose={() => setSelectedPin(null)}
      />
    </div>
  );
}

function EmptyState({ message, action }: { message: string; action?: { label: string; href: string } }) {
  return (
    <div className="flex flex-col items-center justify-center h-64 text-center">
      <p className="text-[var(--color-text-secondary)]">{message}</p>
      {action && (
        <a href={action.href} className="mt-4 btn-primary">
          {action.label}
        </a>
      )}
    </div>
  );
}
