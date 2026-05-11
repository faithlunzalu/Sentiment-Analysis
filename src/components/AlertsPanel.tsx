import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  Flame,
  Activity,
  ChevronDown,
  ChevronUp } from
'lucide-react';
import { api, type Alert } from '../lib/api';
import { useRealtimeFeed } from '../lib/useRealtimeFeed';
import { notify } from '../lib/toast';
const AlertIcon = ({ type }: {type: string;}) => {
  switch (type) {
    case 'spike':
      return <Activity className="w-4 h-4 text-orange-500" />;
    case 'outage':
      return <AlertTriangle className="w-4 h-4 text-red-500" />;
    case 'influencer':
      return <Flame className="w-4 h-4 text-purple-500" />;
    default:
      return <AlertTriangle className="w-4 h-4 text-slate-500" />;
  }
};

export function AlertsPanel() {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [ackLoading, setAckLoading] = useState<Record<string, boolean>>({});

  const { newAlerts } = useRealtimeFeed();

  const fetchAlerts = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getAlerts();
      setAlerts(res);
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Failed to load alerts';
      setError(msg);
      notify.error('Failed to load alerts', msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchAlerts();
  }, []);

  useEffect(() => {
    if (newAlerts.length === 0) return;
    setAlerts((prev) => {
      const safePrev = Array.isArray(prev) ? prev : []
      const byId = new Map(safePrev.map((a) => [a.id, a]));
      for (const a of newAlerts) {
        if (a.acknowledged) continue;
        byId.set(a.id, a);
      }
      return Array.from(byId.values()).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
    });
  }, [newAlerts]);

  const activeAlerts = useMemo(() => {
    const safeAlerts = Array.isArray(alerts) ? alerts : []
    return safeAlerts.filter((a) => !a.acknowledged)
  }, [alerts]);

  const acknowledge = async (id: string) => {
    setAckLoading((m) => ({ ...m, [id]: true }));
    try {
      await api.acknowledgeAlert(id);
      setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, acknowledged: true } : a)));
      if (expandedId === id) setExpandedId(null);
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Failed to acknowledge';
      setError(msg);
      notify.error('Failed to acknowledge alert', msg);
    } finally {
      setAckLoading((m) => ({ ...m, [id]: false }));
    }
  };

  const listContent = (() => {
    if (loading) {
      return (
        <div className="space-y-2 animate-pulse">
          <div className="h-16 rounded-lg bg-slate-200 dark:bg-slate-800" />
          <div className="h-16 rounded-lg bg-slate-200 dark:bg-slate-800" />
          <div className="h-16 rounded-lg bg-slate-200 dark:bg-slate-800" />
        </div>
      );
    }

    if (error) {
      return (
        <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/40">
          <p className="text-sm font-semibold text-slate-900 dark:text-white">Failed to load alerts</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{error}</p>
          <button
            onClick={fetchAlerts}
            className="mt-3 px-3 py-2 text-xs font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-700 transition-colors"
          >
            Retry
          </button>
        </div>
      );
    }

    if (activeAlerts.length === 0) {
      return (
        <div className="h-full flex items-center justify-center">
          <p className="text-sm text-slate-500 dark:text-slate-400">No active alerts.</p>
        </div>
      );
    }

    return activeAlerts.map((alert) => (
      <div
        key={alert.id}
        className={`border rounded-lg transition-colors ${alert.severity === 'high' ? 'border-red-200 dark:border-red-900/50 bg-red-50/50 dark:bg-red-900/10' : 'border-orange-200 dark:border-orange-900/50 bg-orange-50/50 dark:bg-orange-900/10'}`}>
        
        <div
        className="p-3 flex items-start gap-3 cursor-pointer"
        onClick={() =>
        setExpandedId(expandedId === alert.id ? null : alert.id)
        }>
        
          <div className="mt-0.5">
            <AlertIcon type={alert.type} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex justify-between items-start mb-1">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate pr-2">
                {alert.title}
              </h4>
              <span className="text-xs text-slate-500 whitespace-nowrap">
                {alert.timestamp}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-1">
              {alert.message}
            </p>
          </div>
          <div className="mt-1 text-slate-400">
            {expandedId === alert.id ?
          <ChevronUp className="w-4 h-4" /> :

          <ChevronDown className="w-4 h-4" />
          }
          </div>
        </div>

        <AnimatePresence>
          {expandedId === alert.id && (
            <motion.div
              initial={{
                height: 0,
                opacity: 0
              }}
              animate={{
                height: 'auto',
                opacity: 1
              }}
              exit={{
                height: 0,
                opacity: 0
              }}
              className="overflow-hidden">
              
                  <div className="px-3 pb-3 pt-1 ml-7 text-xs text-slate-700 dark:text-slate-300 border-t border-slate-200/50 dark:border-slate-700/50">
                    <p className="mb-2">{alert.message}</p>
                    <div className="flex gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          void acknowledge(alert.id);
                        }}
                        disabled={Boolean(ackLoading[alert.id])}
                        className="px-2 py-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors disabled:opacity-60"
                      >
                        {ackLoading[alert.id] ? 'Acknowledging…' : 'Acknowledge'}
                      </button>
                      <button className="px-2 py-1 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800/50 rounded hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors">
                        Create Ticket
                      </button>
                    </div>
                  </div>
                </motion.div>
          )}
        </AnimatePresence>
      </div>
    ));
  })();

  return (
    <div className="flex flex-col h-1/2 border-b border-slate-200 dark:border-slate-800">
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex justify-between items-center">
        <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-red-500" />
          System Alerts
        </h3>
        <span className="bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 text-xs font-bold px-2 py-0.5 rounded-full">
          {activeAlerts.length} Active
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {listContent}
      </div>
    </div>);

}