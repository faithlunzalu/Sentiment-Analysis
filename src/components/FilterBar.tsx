import React from 'react';
import { Search, Filter, Clock } from 'lucide-react';
interface FilterBarProps {
  search: string;
  setSearch: (val: string) => void;
  sentimentFilter: string;
  setSentimentFilter: (val: string) => void;
  platformFilter: string;
  setPlatformFilter: (val: string) => void;
}
export function FilterBar({
  search,
  setSearch,
  sentimentFilter,
  setSentimentFilter,
  platformFilter,
  setPlatformFilter
}: FilterBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-3 p-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
      <div className="relative flex-1 min-w-[200px]">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder="Search keywords, handles..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-3 py-1.5 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/50 dark:text-slate-200 transition-shadow" />
        
      </div>

      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1.5 px-2 py-1.5 border border-slate-200 dark:border-slate-800 rounded-md bg-white dark:bg-slate-950">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <select
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value)}
            className="text-sm bg-transparent border-none focus:outline-none dark:text-slate-200 cursor-pointer">
            
            <option value="all">All Platforms</option>
            <option value="twitter">Twitter/X</option>
            <option value="facebook">Facebook</option>
            <option value="instagram">Instagram</option>
          </select>
        </div>

        <div className="flex items-center gap-1.5 px-2 py-1.5 border border-slate-200 dark:border-slate-800 rounded-md bg-white dark:bg-slate-950">
          <div className="w-2 h-2 rounded-full bg-slate-400" />
          <select
            value={sentimentFilter}
            onChange={(e) => setSentimentFilter(e.target.value)}
            className="text-sm bg-transparent border-none focus:outline-none dark:text-slate-200 cursor-pointer">
            
            <option value="all">All Sentiment</option>
            <option value="positive">Positive</option>
            <option value="neutral">Neutral</option>
            <option value="negative">Negative</option>
          </select>
        </div>
      </div>
    </div>);

}