import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ExternalLink,
  ShieldAlert,
  CheckCircle2,
  Heart,
  Share2,
  MessageSquare } from
'lucide-react';
import { api, type Post } from '../lib/api';
import { notify } from '../lib/toast';
interface PostDetailModalProps {
  post: Post | null;
  onClose: () => void;
}
export function PostDetailModal({ post, onClose }: PostDetailModalProps) {
  const [fullPost, setFullPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    if (!post) {
      setFullPost(null);
      setError(null);
      setLoading(false);
      return () => {
        cancelled = true;
      };
    }
    setFullPost(null);
    setError(null);
    setLoading(true);
    api.getPost(post.id).then((p) => {
      if (cancelled) return;
      setFullPost(p);
      setLoading(false);
    }).catch((e) => {
      if (cancelled) return;
      const msg = e instanceof Error ? e.message : 'Failed to load post';
      setError(msg);
      notify.error('Failed to load post', msg);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [post]);

  if (!post) return null;
  const p = fullPost ?? post;
  const sentimentColors = {
    positive:
    'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800',
    neutral:
    'text-yellow-600 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800',
    negative:
    'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
  };
  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
        <motion.div
          initial={{
            opacity: 0,
            scale: 0.95,
            y: 10
          }}
          animate={{
            opacity: 1,
            scale: 1,
            y: 0
          }}
          exit={{
            opacity: 0,
            scale: 0.95,
            y: 10
          }}
          className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 flex flex-col max-h-[90vh]">
          
          <div className="flex justify-between items-center p-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Post Details
            </h2>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
              
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-5 overflow-y-auto">
            {loading && (
              <div className="mb-4 animate-pulse h-10 rounded bg-slate-200 dark:bg-slate-800" />
            )}
            {error && (
              <div className="mb-4 p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/40">
                <p className="text-xs text-slate-600 dark:text-slate-300">{error}</p>
              </div>
            )}
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {p.authorName}
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {p.handle} • {p.platform}
                </p>
              </div>
              <div
                className={`px-2.5 py-1 rounded-full border text-xs font-semibold capitalize flex items-center gap-1.5 ${sentimentColors[p.sentiment]}`}>
                
                <div className="w-1.5 h-1.5 rounded-full bg-current" />
                {p.sentiment}
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-4 mb-6 border border-slate-100 dark:border-slate-800">
              <p className="text-slate-800 dark:text-slate-200 text-base leading-relaxed whitespace-pre-wrap">
                {p.text}
              </p>
              <p className="text-xs text-slate-400 mt-3">
                {new Date(p.timestamp).toLocaleString()}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 mb-6">
              <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-lg border border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center">
                <Heart className="w-4 h-4 text-slate-400 mb-1" />
                <span className="text-sm font-semibold text-slate-900 dark:text-white">
                  {p.likes.toLocaleString()}
                </span>
                <span className="text-[10px] text-slate-500 uppercase tracking-wider">
                  Likes
                </span>
              </div>
              <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-lg border border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center">
                <Share2 className="w-4 h-4 text-slate-400 mb-1" />
                <span className="text-sm font-semibold text-slate-900 dark:text-white">
                  {p.shares.toLocaleString()}
                </span>
                <span className="text-[10px] text-slate-500 uppercase tracking-wider">
                  Shares
                </span>
              </div>
              <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-lg border border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center">
                <MessageSquare className="w-4 h-4 text-slate-400 mb-1" />
                <span className="text-sm font-semibold text-slate-900 dark:text-white">
                  {p.comments.toLocaleString()}
                </span>
                <span className="text-[10px] text-slate-500 uppercase tracking-wider">
                  Comments
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Actions
              </h4>
              <div className="grid grid-cols-2 gap-3">
                <button className="flex items-center justify-center gap-2 w-full py-2 px-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
                  <ExternalLink className="w-4 h-4" />
                  View Original
                </button>
                <button className="flex items-center justify-center gap-2 w-full py-2 px-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
                  <CheckCircle2 className="w-4 h-4" />
                  Resolve
                </button>
                <button className="col-span-2 flex items-center justify-center gap-2 w-full py-2 px-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 rounded-lg text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors">
                  <ShieldAlert className="w-4 h-4" />
                  Escalate to Care Team
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>);

}