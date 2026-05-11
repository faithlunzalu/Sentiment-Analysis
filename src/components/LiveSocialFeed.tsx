import { memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Twitter, Facebook, Instagram, MessageCircle } from 'lucide-react';
import { type Post } from '../lib/api';
interface LiveSocialFeedProps {
  posts: Post[];
  onSelectPost: (post: Post) => void;
  onLoadMore?: () => void;
  hasMore?: boolean;
  loadingMore?: boolean;
}
const PlatformIcon = ({ platform }: {platform: string;}) => {
  switch (platform) {
    case 'twitter':
      return <Twitter className="w-4 h-4 text-sky-500" />;
    case 'facebook':
      return <Facebook className="w-4 h-4 text-blue-600" />;
    case 'instagram':
      return <Instagram className="w-4 h-4 text-pink-600" />;
    default:
      return <MessageCircle className="w-4 h-4 text-slate-500" />;
  }
};
const SentimentDot = ({ sentiment }: {sentiment: string;}) => {
  const colors = {
    positive: 'bg-sentiment-positive',
    neutral: 'bg-sentiment-neutral',
    negative: 'bg-sentiment-negative'
  };
  return (
    <div
      className={`w-2 h-2 rounded-full ${colors[sentiment as keyof typeof colors]}`} />);


};
const FeedItem = memo(function FeedItem({
  post,
  onSelectPost,
  relativeTime,
}: {
  post: Post
  onSelectPost: (post: Post) => void
  relativeTime: (iso: string) => string
}) {
  return (
    <motion.div
      key={post.id}
      initial={{
        opacity: 0,
        y: -20,
        scale: 0.95
      }}
      animate={{
        opacity: 1,
        y: 0,
        scale: 1
      }}
      exit={{
        opacity: 0,
        scale: 0.95
      }}
      transition={{
        duration: 0.3,
        ease: 'easeOut'
      }}
      onClick={() => onSelectPost(post)}
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3.5 cursor-pointer hover:border-blue-300 dark:hover:border-blue-700 hover:shadow-sm transition-all group">
      
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-center gap-2">
          <PlatformIcon platform={post.platform} />
          <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {post.authorName}
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {post.handle}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 dark:text-slate-500">
            {relativeTime(post.timestamp)}
          </span>
          <SentimentDot sentiment={post.sentiment} />
        </div>
      </div>
      <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
        {post.text}
      </p>
    </motion.div>
  )
})

export function LiveSocialFeed({ posts, onSelectPost, onLoadMore, hasMore, loadingMore }: LiveSocialFeedProps) {
  const relativeTime = (iso: string) => {
    const ts = new Date(iso).getTime();
    const diff = Date.now() - ts;
    const mins = Math.max(0, Math.floor(diff / 60000));
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins} min${mins === 1 ? '' : 's'} ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
    const days = Math.floor(hours / 24);
    return `${days} day${days === 1 ? '' : 's'} ago`;
  };
  return (
    <div
      className="flex-1 overflow-y-auto bg-slate-50/30 dark:bg-slate-900/20"
      onScroll={(e) => {
        if (!onLoadMore || !hasMore || loadingMore) return
        const el = e.currentTarget
        const distance = el.scrollHeight - el.scrollTop - el.clientHeight
        if (distance < 300) onLoadMore()
      }}
    >
      <div className="sticky top-0 z-10 bg-white/80 dark:bg-slate-950/80 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800 px-4 py-2 flex justify-between items-center">
        <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
          </span>
          Live Feed
        </h3>
        <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
          Raw Data Stream
        </span>
      </div>

      <div className="p-3 space-y-3">
        <AnimatePresence initial={false}>
          {posts.map((post) =>
            <FeedItem key={post.id} post={post} onSelectPost={onSelectPost} relativeTime={relativeTime} />
          )}
        </AnimatePresence>

        {loadingMore && (
          <div className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
            Loading more…
          </div>
        )}

        {!hasMore && posts.length > 0 && (
          <div className="py-6 text-center text-xs text-slate-400 dark:text-slate-500">
            You’re all caught up.
          </div>
        )}

        {posts.length === 0 &&
        <div className="text-center py-10 text-slate-500 dark:text-slate-400 text-sm">
            No posts match the current filters.
          </div>
        }
      </div>
    </div>);

}