'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, Plus, User, LogOut, Settings, ChevronDown } from 'lucide-react';
import { useAuth } from '@/lib/hooks/useAuth';
import { Avatar, ThemeToggle, Tooltip } from '@/components/ui';
import { createClient } from '@/lib/supabase/client';

export function Navbar() {
  const { user, signOut, loading } = useAuth();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showCreateMenu, setShowCreateMenu] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const createMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
      if (createMenuRef.current && !createMenuRef.current.contains(e.target as Node)) {
        setShowCreateMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    router.push('/');
  };

  return (
    <nav className="sticky top-0 z-40 bg-[var(--color-bg)]/95 backdrop-blur-sm border-b border-[var(--color-border)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-0.5 text-xl font-bold text-[var(--color-text)] hover:text-lavender transition-colors">
              mood<span className="text-lavender">.</span>
            </Link>

            <form onSubmit={handleSearch} className="hidden sm:block relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-text-secondary)]" />
              <input
                type="search"
                placeholder="Search mood."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-64 pl-10 pr-4 py-2 rounded-full bg-[var(--color-border)] text-[var(--color-text)] placeholder:text-[var(--color-text-secondary)] focus:outline-none focus:ring-2 focus:ring-lavender transition-all"
              />
            </form>
          </div>

          <div className="flex items-center gap-4">
            <ThemeToggle />

            {loading ? (
              <div className="w-10 h-10 rounded-full bg-[var(--color-border)] animate-pulse" />
            ) : user ? (
              <>
                <div className="relative" ref={createMenuRef}>
                  <Tooltip content="Create" position="bottom">
                    <button
                      onClick={() => setShowCreateMenu(!showCreateMenu)}
                      className="flex items-center gap-2 btn-primary text-sm"
                    >
                      <Plus className="w-4 h-4" />
                      <span className="hidden sm:inline">Create</span>
                      <ChevronDown className="w-3 h-3 hidden sm:inline" />
                    </button>
                  </Tooltip>

                  {showCreateMenu && (
                    <div className="absolute right-0 top-full mt-2 w-48 py-2 bg-[var(--color-bg)] rounded-lg shadow-lift border border-[var(--color-border)] animate-scale-in">
                      <Link
                        href="/pins/create"
                        onClick={() => setShowCreateMenu(false)}
                        className="block px-4 py-2 text-sm text-[var(--color-text)] hover:bg-[var(--color-border)] transition-colors"
                      >
                        Create Pin
                      </Link>
                      <Link
                        href="/boards/create"
                        onClick={() => setShowCreateMenu(false)}
                        className="block px-4 py-2 text-sm text-[var(--color-text)] hover:bg-[var(--color-border)] transition-colors"
                      >
                        Create Board
                      </Link>
                    </div>
                  )}
                </div>

                <div className="relative" ref={userMenuRef}>
                  <button
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center gap-2 p-1 rounded-full hover:bg-[var(--color-border)] transition-colors"
                  >
                    <Avatar src={user.avatar} alt={user.username} size="sm" />
                  </button>

                  {showUserMenu && (
                    <div className="absolute right-0 top-full mt-2 w-56 py-2 bg-[var(--color-bg)] rounded-lg shadow-lift border border-[var(--color-border)] animate-scale-in">
                      <div className="px-4 py-2 border-b border-[var(--color-border)]">
                        <p className="font-medium text-[var(--color-text)]">{user.username}</p>
                        <p className="text-sm text-[var(--color-text-secondary)]">{user.email}</p>
                      </div>
                      <Link
                        href={`/profile/${user.username}`}
                        onClick={() => setShowUserMenu(false)}
                        className="flex items-center gap-3 px-4 py-2 text-sm text-[var(--color-text)] hover:bg-[var(--color-border)] transition-colors"
                      >
                        <User className="w-4 h-4" />
                        Profile
                      </Link>
                      <Link
                        href="/boards"
                        onClick={() => setShowUserMenu(false)}
                        className="flex items-center gap-3 px-4 py-2 text-sm text-[var(--color-text)] hover:bg-[var(--color-border)] transition-colors"
                      >
                        <Settings className="w-4 h-4" />
                        My Boards
                      </Link>
                      <button
                        onClick={handleSignOut}
                        className="flex items-center gap-3 w-full px-4 py-2 text-sm text-[var(--color-text)] hover:bg-[var(--color-border)] transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        Log out
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <Link href="/login" className="btn-ghost text-sm">
                  Log in
                </Link>
                <Link href="/signup" className="btn-primary text-sm">
                  Sign up
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
