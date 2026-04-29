import React from 'react';
import { Users, Heart, Share2, MessageSquare } from 'lucide-react';
import { Post } from '../lib/mockData';
interface InfluentialUsersProps {
  posts: Post[];
}
export function InfluentialUsers({ posts }: InfluentialUsersProps) {
  const influencers = posts.filter((p) => p.isInfluencer).slice(0, 4);
  return (
    <div className="flex flex-col h-1/2 bg-slate-50/30 dark:bg-slate-900/20">
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center sticky top-0 bg-white/80 dark:bg-slate-950/80 backdrop-blur-sm z-10">
        <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
          <Users className="w-4 h-4 text-blue-500" />
          High-Impact Posts
        </h3>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {influencers.map((post) =>
        <div
          key={post.id}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3 hover:shadow-sm transition-shadow">
          
            <div className="flex justify-between items-center mb-2">
              <div>
                <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 block">
                  {post.authorName}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {post.handle}
                </span>
              </div>
              <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400">
                Influencer
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 mb-3">
              {post.text}
            </p>
            <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
              <div className="flex items-center gap-1">
                <Heart className="w-3 h-3" /> {post.likes.toLocaleString()}
              </div>
              <div className="flex items-center gap-1">
                <Share2 className="w-3 h-3" /> {post.shares.toLocaleString()}
              </div>
              <div className="flex items-center gap-1">
                <MessageSquare className="w-3 h-3" />{' '}
                {post.comments.toLocaleString()}
              </div>
            </div>
          </div>
        )}
        {influencers.length === 0 &&
        <div className="text-center py-6 text-slate-500 text-sm">
            No high-impact posts detected.
          </div>
        }
      </div>
    </div>);

}