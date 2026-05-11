import { memo, useEffect, useState } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer } from
'recharts';
import { api, type SentimentSnapshot } from '../lib/api';
import { notify } from '../lib/toast';
export const SentimentTrendChart = memo(function SentimentTrendChart() {
  const [timeRange, setTimeRange] = useState<'1H' | '24H' | '7D'>('1H');
  const [data, setData] = useState<SentimentSnapshot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    api.getSentimentTrend(timeRange).then((rows) => {
      if (cancelled) return;
      if (!Array.isArray(rows)) {
        throw new Error('Invalid trend response')
      }
      setData(rows as SentimentSnapshot[]);
      setLoading(false);
    }).catch((e) => {
      if (cancelled) return;
      const msg = e instanceof Error ? e.message : 'Failed to load trend';
      setError(msg);
      notify.error('Failed to load sentiment trend', msg);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [timeRange]);

  const safeData = Array.isArray(data) ? data : []
  const chartData = safeData.map((d) => ({
    time:
      timeRange === '7D'
        ? new Date(d.timestamp).toLocaleDateString(undefined, { weekday: 'short' })
        : new Date(d.timestamp).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }),
    positive: d.positive,
    neutral: d.neutral,
    negative: d.negative,
  }));
  return (
    <div className="flex flex-col h-64 p-4 border-b border-slate-200 dark:border-slate-800">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
          Sentiment Trend
        </h3>
        <div className="flex bg-slate-100 dark:bg-slate-800 rounded-md p-0.5">
          {(['1H', '24H', '7D'] as const).map((range) =>
          <button
            key={range}
            onClick={() => setTimeRange(range)}
            className={`px-3 py-1 text-xs font-medium rounded-sm transition-colors ${timeRange === range ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}>
            
              {range}
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 w-full min-h-0">
        {loading ? (
          <div className="h-full w-full animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />
        ) : error ? (
          <div className="h-full w-full flex items-center justify-center">
            <div className="text-center">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">Failed to load trend</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{error}</p>
            </div>
          </div>
        ) : chartData.length === 0 ? (
          <div className="h-full w-full flex items-center justify-center">
            <p className="text-sm text-slate-500 dark:text-slate-400">No trend data yet.</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={chartData}
              margin={{
                top: 5,
                right: 0,
                left: -20,
                bottom: 0
              }}>
            
            <defs>
              <linearGradient id="colorPos" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorNeu" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#eab308" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#eab308" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorNeg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#334155"
              opacity={0.2} />
            
            <XAxis
              dataKey="time"
              axisLine={false}
              tickLine={false}
              tick={{
                fontSize: 11,
                fill: '#64748b'
              }}
              dy={10} />
            
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{
                fontSize: 11,
                fill: '#64748b'
              }} />
            
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(15, 23, 42, 0.9)',
                border: 'none',
                borderRadius: '8px',
                color: '#fff',
                fontSize: '12px'
              }}
              itemStyle={{
                fontSize: '12px'
              }} />
            
            <Area
              type="monotone"
              dataKey="positive"
              stroke="#22c55e"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorPos)" />
            
            <Area
              type="monotone"
              dataKey="neutral"
              stroke="#eab308"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorNeu)" />
            
            <Area
              type="monotone"
              dataKey="negative"
              stroke="#ef4444"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorNeg)" />
            
          </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>);

});