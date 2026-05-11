import { useEffect, useMemo, useState } from 'react';
import { Moon, Sun, ShieldCheck, Activity } from 'lucide-react';
import { FilterBar } from './components/FilterBar';
import { SentimentTrendChart } from './components/SentimentTrendChart';
import { LiveSocialFeed } from './components/LiveSocialFeed';
import { AlertsPanel } from './components/AlertsPanel';
import { InfluentialUsers } from './components/InfluentialUsers';
import { PostDetailModal } from './components/PostDetailModal';
import { api, type Post } from './lib/api';
import { useRealtimeFeed } from './lib/useRealtimeFeed';
import { notify } from './lib/toast';
export function App() {
  const [isDark, setIsDark] = useState(false);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [postsError, setPostsError] = useState<string | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [offset, setOffset] = useState(0);
  const pageSize = 30;
  const [search, setSearch] = useState('');
  const [sentimentFilter, setSentimentFilter] = useState('all');
  const [platformFilter, setPlatformFilter] = useState('all');
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);

  const { newPosts } = useRealtimeFeed();

  const fetchInitialPosts = async () => {
    setLoadingPosts(true);
    setPostsError(null);
    try {
      const res = await api.getPosts({ limit: pageSize, offset: 0 });
      setPosts(res.items);
      setOffset(res.items.length);
      setHasMore(res.items.length < res.total);
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Failed to load posts';
      setPostsError(msg);
      notify.error('Failed to load posts', msg);
    } finally {
      setLoadingPosts(false);
    }
  };

  const loadMore = async () => {
    if (loadingMore || loadingPosts || !hasMore) return;
    setLoadingMore(true);
    try {
      const currentOffset = offset;
      const res = await api.getPosts({ limit: pageSize, offset: currentOffset });
      setPosts((prev) => [...prev, ...res.items.filter((p) => !prev.some((x) => x.id === p.id))]);
      setOffset(currentOffset + res.items.length);
      setHasMore(currentOffset + res.items.length < res.total);
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Failed to load more posts';
      notify.error('Failed to load more posts', msg);
    } finally {
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    void fetchInitialPosts();
  }, []);

  useEffect(() => {
    if (newPosts.length === 0) return;
    setPosts((prev) => {
      const existing = new Set(prev.map((p) => p.id));
      const toAdd = newPosts.filter((p) => !existing.has(p.id));
      if (toAdd.length === 0) return prev;
      return [...toAdd, ...prev];
    });
  }, [newPosts]);

  const filteredPosts = useMemo(() => posts.filter((post) => {
    const matchesSearch =
    post.text.toLowerCase().includes(search.toLowerCase()) ||
    post.handle.toLowerCase().includes(search.toLowerCase());
    const matchesSentiment =
    sentimentFilter === 'all' || post.sentiment === sentimentFilter;
    const matchesPlatform =
    platformFilter === 'all' || post.platform === platformFilter;
    return matchesSearch && matchesSentiment && matchesPlatform;
  }), [posts, search, sentimentFilter, platformFilter]);
  return (
    <div className={`min-h-screen ${isDark ? 'dark' : ''}`}>
      <div className="bg-slate-100 dark:bg-slate-900 min-h-screen p-4 md:p-8 flex justify-center items-center font-sans transition-colors duration-200">
        <div className="w-full max-w-[1200px] h-[85vh] min-h-[600px] bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl flex flex-col overflow-hidden">
          <header className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 z-20">
            <div className="flex items-center gap-3">
              <div className="p-1.5 bg-blue-50 dark:bg-blue-900/30 rounded-md">
                <Activity className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <h1 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                  Customer Sentiment & Social Intelligence
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  Real-time monitoring module
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 dark:bg-slate-800 rounded-full border border-slate-200 dark:border-slate-700">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Agent View
                </span>
              </div>

              <button
                onClick={() => setIsDark(!isDark)}
                className="p-1.5 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 transition-colors rounded-md hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Toggle theme">
                
                {isDark ?
                <Sun className="w-4 h-4" /> :

                <Moon className="w-4 h-4" />
                }
              </button>
            </div>
          </header>

          <FilterBar
            search={search}
            setSearch={setSearch}
            sentimentFilter={sentimentFilter}
            setSentimentFilter={setSentimentFilter}
            platformFilter={platformFilter}
            setPlatformFilter={setPlatformFilter} />
          

          <div className="flex flex-1 overflow-hidden">
            <div className="w-full md:w-[65%] flex flex-col border-r border-slate-200 dark:border-slate-800">
              <SentimentTrendChart />
              {loadingPosts ? (
                <div className="flex-1 p-4">
                  <div className="animate-pulse space-y-3">
                    <div className="h-10 bg-slate-200 dark:bg-slate-800 rounded" />
                    <div className="h-20 bg-slate-200 dark:bg-slate-800 rounded" />
                    <div className="h-20 bg-slate-200 dark:bg-slate-800 rounded" />
                  </div>
                </div>
              ) : postsError ? (
                <div className="flex-1 p-6 flex flex-col items-start justify-center gap-3">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    Failed to load posts
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{postsError}</p>
                  <button
                    onClick={fetchInitialPosts}
                    className="px-3 py-2 text-xs font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-700 transition-colors"
                  >
                    Retry
                  </button>
                </div>
              ) : filteredPosts.length === 0 ? (
                <div className="flex-1 p-6 flex items-center justify-center">
                  <p className="text-sm text-slate-500 dark:text-slate-400">No posts found.</p>
                </div>
              ) : (
                <LiveSocialFeed
                  posts={filteredPosts}
                  onSelectPost={setSelectedPost}
                  onLoadMore={loadMore}
                  hasMore={hasMore}
                  loadingMore={loadingMore}
                />
              )}
              
            </div>

            <div className="hidden md:flex w-[35%] flex-col bg-slate-50/30 dark:bg-slate-900/20">
              <AlertsPanel />
              <InfluentialUsers posts={posts} />
            </div>
          </div>
        </div>

        <PostDetailModal
          post={selectedPost}
          onClose={() => setSelectedPost(null)} />
        
      </div>
    </div>);

}