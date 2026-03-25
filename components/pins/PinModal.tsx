'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { 
  Heart, 
  MessageCircle, 
  Send, 
  Bookmark, 
  MoreHorizontal,
  ExternalLink,
  UserPlus
} from 'lucide-react';
import { Modal, Avatar, Button, Textarea, Tooltip } from '@/components/ui';
import { useAuth } from '@/lib/hooks/useAuth';
import { createClient } from '@/lib/supabase/client';
import { formatDate, formatNumber, isValidUrl } from '@/lib/utils';
import type { Pin, Comment, User } from '@/lib/types';
import { cn } from '@/lib/utils';

interface PinModalProps {
  pin: Pin | null;
  isOpen: boolean;
  onClose: () => void;
}

export function PinModal({ pin, isOpen, onClose }: PinModalProps) {
  const { user } = useAuth();
  const supabase = createClient();
  const [isLiked, setIsLiked] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [likesCount, setLikesCount] = useState(pin?._count?.likes || 0);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showAllComments, setShowAllComments] = useState(false);

  useEffect(() => {
    if (pin) {
      setLikesCount(pin._count?.likes || 0);
      setIsLiked(pin.is_liked || false);
      fetchComments();
    }
  }, [pin]);

  const fetchComments = async () => {
    if (!pin) return;
    
    const { data } = await supabase
      .from('comments')
      .select(`
        *,
        user:users(*),
        replies:comments(*, user:users(*))
      `)
      .eq('pin_id', pin.id)
      .is('parent_id', null)
      .order('created_at', { ascending: false });

    if (data) {
      setComments(data as Comment[]);
    }
  };

  const handleLike = async () => {
    if (!user || !pin) return;

    if (isLiked) {
      await supabase
        .from('likes')
        .delete()
        .eq('user_id', user.id)
        .eq('pin_id', pin.id);
      setLikesCount((prev) => prev - 1);
    } else {
      await supabase
        .from('likes')
        .insert({ user_id: user.id, pin_id: pin.id });
      setLikesCount((prev) => prev + 1);
    }
    setIsLiked(!isLiked);
  };

  const handleComment = async () => {
    if (!user || !pin || !newComment.trim()) return;

    setSubmitting(true);
    const { data } = await supabase
      .from('comments')
      .insert({ 
        user_id: user.id, 
        pin_id: pin.id, 
        content: newComment.trim() 
      })
      .select(`*, user:users(*)`)
      .single();

    if (data) {
      setComments([data as Comment, ...comments]);
      setNewComment('');
    }
    setSubmitting(false);
  };

  const handleReply = async (parentId: string, content: string) => {
    if (!user || !pin || !content.trim()) return;

    setSubmitting(true);
    const { data } = await supabase
      .from('comments')
      .insert({ 
        user_id: user.id, 
        pin_id: pin.id, 
        parent_id: parentId,
        content: content.trim() 
      })
      .select(`*, user:users(*)`)
      .single();

    if (data) {
      await fetchComments();
    }
    setSubmitting(false);
  };

  const handleShare = async () => {
    if (!pin) return;
    const url = `${window.location.origin}/pins/${pin.id}`;
    
    if (navigator.share) {
      await navigator.share({
        title: pin.description || 'Check out this pin',
        url,
      });
    } else {
      await navigator.clipboard.writeText(url);
    }
  };

  const handleSave = async () => {
    if (!user || !pin) return;
    setIsSaved(!isSaved);
  };

  if (!pin) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} showCloseButton={true}>
      <div className="flex flex-col md:flex-row max-h-[90vh]">
        <div className="relative w-full md:w-1/2 bg-[var(--color-border)] flex items-center justify-center">
          <Image
            src={pin.image_url}
            alt={pin.description || 'Pin image'}
            width={800}
            height={600}
            className="max-w-full max-h-[90vh] object-contain"
          />
        </div>

        <div className="w-full md:w-1/2 p-6 flex flex-col max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              {pin.user && (
                <Link href={`/profile/${pin.user.username}`} onClick={onClose}>
                  <Avatar src={pin.user.avatar} alt={pin.user.username} size="md" />
                </Link>
              )}
              <div>
                <Link 
                  href={`/profile/${pin.user?.username}`} 
                  onClick={onClose}
                  className="font-medium text-[var(--color-text)] hover:text-lavender transition-colors"
                >
                  {pin.user?.username}
                </Link>
                <p className="text-xs text-[var(--color-text-secondary)]">
                  {formatDate(pin.created_at)}
                </p>
              </div>
            </div>

            {user && user.id !== pin.user_id && (
              <Tooltip content="Follow" position="left">
                <Button variant="icon" size="sm">
                  <UserPlus className="w-4 h-4" />
                </Button>
              </Tooltip>
            )}
          </div>

          {pin.description && (
            <p className="text-[var(--color-text)] mb-4 whitespace-pre-wrap">
              {pin.description}
            </p>
          )}

          {pin.link && isValidUrl(pin.link) && (
            <a 
              href={pin.link}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-3 mb-4 bg-[var(--color-border)] rounded-lg hover:bg-lavender/20 transition-colors"
            >
              <ExternalLink className="w-4 h-4 text-lavender" />
              <span className="text-sm text-[var(--color-text)] truncate">
                {new URL(pin.link).hostname}
              </span>
            </a>
          )}

          {pin.board && (
            <Link 
              href={`/boards/${pin.board.id}`}
              onClick={onClose}
              className="flex items-center gap-2 mb-4 p-3 bg-[var(--color-border)] rounded-lg hover:bg-lavender/20 transition-colors"
            >
              {pin.board.cover_image && (
                <Image
                  src={pin.board.cover_image}
                  alt={pin.board.title}
                  width={40}
                  height={40}
                  className="w-10 h-10 object-cover rounded"
                />
              )}
              <div>
                <p className="text-sm font-medium text-[var(--color-text)]">
                  {pin.board.title}
                </p>
                <p className="text-xs text-[var(--color-text-secondary)]">
                  Board
                </p>
              </div>
            </Link>
          )}

          <div className="flex items-center gap-2 mb-6">
            <Tooltip content={isLiked ? 'Unlike' : 'Like'} position="bottom">
              <button
                onClick={handleLike}
                className={cn(
                  'flex items-center gap-2 px-4 py-2 rounded-full transition-all',
                  isLiked 
                    ? 'bg-lavender text-dark' 
                    : 'bg-[var(--color-border)] text-[var(--color-text)] hover:bg-lavender/20'
                )}
              >
                <Heart className={cn('w-4 h-4', isLiked && 'fill-current')} />
                <span className="text-sm font-medium">{formatNumber(likesCount)}</span>
              </button>
            </Tooltip>

            <Tooltip content="Comment" position="bottom">
              <button className="flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--color-border)] text-[var(--color-text)] hover:bg-lavender/20 transition-colors">
                <MessageCircle className="w-4 h-4" />
              </button>
            </Tooltip>

            <Tooltip content="Share" position="bottom">
              <button 
                onClick={handleShare}
                className="p-2 rounded-full bg-[var(--color-border)] text-[var(--color-text)] hover:bg-lavender/20 transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </Tooltip>

            <Tooltip content={isSaved ? 'Unsave' : 'Save'} position="bottom">
              <button 
                onClick={handleSave}
                className={cn(
                  'p-2 rounded-full transition-all ml-auto',
                  isSaved 
                    ? 'bg-lavender text-dark' 
                    : 'bg-[var(--color-border)] text-[var(--color-text)] hover:bg-lavender/20'
                )}
              >
                <Bookmark className={cn('w-4 h-4', isSaved && 'fill-current')} />
              </button>
            </Tooltip>
          </div>

          <div className="border-t border-[var(--color-border)] pt-4 flex-1">
            <h3 className="font-medium text-[var(--color-text)] mb-4">
              Comments {comments.length > 0 && `(${comments.length})`}
            </h3>

            {user && (
              <div className="flex gap-3 mb-6">
                <Avatar src={user.avatar} alt={user.username} size="sm" />
                <div className="flex-1 flex gap-2">
                  <Textarea
                    placeholder="Add a comment..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    rows={1}
                    className="flex-1 min-h-[40px] max-h-[120px]"
                  />
                  <Button
                    onClick={handleComment}
                    disabled={!newComment.trim() || submitting}
                    size="sm"
                  >
                    Post
                  </Button>
                </div>
              </div>
            )}

            <div className="space-y-4">
              {comments.slice(0, showAllComments ? undefined : 3).map((comment) => (
                <CommentItem 
                  key={comment.id} 
                  comment={comment} 
                  onReply={handleReply}
                  isSubmitting={submitting}
                />
              ))}
              
              {!showAllComments && comments.length > 3 && (
                <button
                  onClick={() => setShowAllComments(true)}
                  className="text-sm text-lavender hover:underline"
                >
                  View all {comments.length} comments
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}

function CommentItem({ 
  comment, 
  onReply, 
  isSubmitting,
  isReply = false 
}: { 
  comment: Comment; 
  onReply: (parentId: string, content: string) => void;
  isSubmitting: boolean;
  isReply?: boolean;
}) {
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyContent, setReplyContent] = useState('');

  const handleSubmitReply = () => {
    if (replyContent.trim()) {
      onReply(comment.id, replyContent);
      setReplyContent('');
      setShowReplyForm(false);
    }
  };

  return (
    <div className={cn('flex gap-3', isReply && 'ml-8 mt-3')}>
      <Avatar src={comment.user?.avatar} alt={comment.user?.username || 'User'} size="sm" />
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <span className="font-medium text-sm text-[var(--color-text)]">
            {comment.user?.username}
          </span>
          <span className="text-xs text-[var(--color-text-secondary)]">
            {formatDate(comment.created_at)}
          </span>
        </div>
        <p className="text-sm text-[var(--color-text)] mt-1">
          {comment.content}
        </p>
        <button
          onClick={() => setShowReplyForm(!showReplyForm)}
          className="text-xs text-[var(--color-text-secondary)] mt-2 hover:text-lavender"
        >
          Reply
        </button>

        {showReplyForm && (
          <div className="flex gap-2 mt-2">
            <input
              type="text"
              placeholder="Write a reply..."
              value={replyContent}
              onChange={(e) => setReplyContent(e.target.value)}
              className="flex-1 px-3 py-2 text-sm rounded border border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-text)] focus:outline-none focus:border-lavender"
            />
            <Button size="sm" onClick={handleSubmitReply} disabled={!replyContent.trim() || isSubmitting}>
              Reply
            </Button>
          </div>
        )}

        {comment.replies && comment.replies.length > 0 && (
          <div className="mt-2">
            {comment.replies.map((reply) => (
              <CommentItem 
                key={reply.id} 
                comment={reply} 
                onReply={onReply}
                isSubmitting={isSubmitting}
                isReply
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
