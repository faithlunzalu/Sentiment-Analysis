import React, { useEffect, useState } from 'react';
import { Moon, Sun, ShieldCheck, Activity } from 'lucide-react';
import { FilterBar } from './components/FilterBar';
import { SentimentTrendChart } from './components/SentimentTrendChart';
import { LiveSocialFeed } from './components/LiveSocialFeed';
import { AlertsPanel } from './components/AlertsPanel';
import { InfluentialUsers } from './components/InfluentialUsers';
import { PostDetailModal } from './components/PostDetailModal';
import { initialPosts, upcomingPosts, mockAlerts, Post } from './lib/mockData';
export function App() {
  const [isDark, setIsDark] = useState(false);
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [upcomingQueue, setUpcomingQueue] = useState<Post[]>(upcomingPosts);
  // Filters
  const [search, setSearch] = useState('');
  const [sentimentFilter, setSentimentFilter] = useState('all');
  const [platformFilter, setPlatformFilter] = useState('all');
  // Modal State
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  // Simulate real-time feed
  useEffect(() => {
    if (upcomingQueue.length === 0) return;
    const timer = setInterval(() => {
      setPosts((prev) => {
        const newPost = upcomingQueue[0];
        setUpcomingQueue((q) => q.slice(1));
        return [newPost, ...prev];
      });
    }, 4000); // Add a new post every 4 seconds
    return () => clearInterval(timer);
  }, [upcomingQueue]);
  // Apply filters
  const filteredPosts = posts.filter((post) => {
    const matchesSearch =
    post.text.toLowerCase().includes(search.toLowerCase()) ||
    post.handle.toLowerCase().includes(search.toLowerCase());
    const matchesSentiment =
    sentimentFilter === 'all' || post.sentiment === sentimentFilter;
    const matchesPlatform =
    platformFilter === 'all' || post.platform === platformFilter;
    return matchesSearch && matchesSentiment && matchesPlatform;
  });
  return (
    <div className={`min-h-screen ${isDark ? 'dark' : ''}`}>
      <div className="bg-slate-100 dark:bg-slate-900 min-h-screen p-4 md:p-8 flex justify-center items-center font-sans transition-colors duration-200">
        {/* Module Container - Simulating an embedded panel in a larger dashboard */}
        <div className="w-full max-w-[1200px] h-[85vh] min-h-[600px] bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl flex flex-col overflow-hidden">
          {/* Top Header */}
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

          {/* Filter Bar */}
          <FilterBar
            search={search}
            setSearch={setSearch}
            sentimentFilter={sentimentFilter}
            setSentimentFilter={setSentimentFilter}
            platformFilter={platformFilter}
            setPlatformFilter={setPlatformFilter} />
          

          {/* Main Content Area */}
          <div className="flex flex-1 overflow-hidden">
            {/* Left Column (65%) */}
            <div className="w-full md:w-[65%] flex flex-col border-r border-slate-200 dark:border-slate-800">
              <SentimentTrendChart />
              <LiveSocialFeed
                posts={filteredPosts}
                onSelectPost={setSelectedPost} />
              
            </div>

            {/* Right Column (35%) */}
            <div className="hidden md:flex w-[35%] flex-col bg-slate-50/30 dark:bg-slate-900/20">
              <AlertsPanel alerts={mockAlerts} />
              <InfluentialUsers posts={posts} />
            </div>
          </div>
        </div>

        {/* Modals */}
        <PostDetailModal
          post={selectedPost}
          onClose={() => setSelectedPost(null)} />
        
      </div>
    </div>);

}