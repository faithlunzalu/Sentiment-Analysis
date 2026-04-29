import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  Flame,
  Activity,
  ChevronDown,
  ChevronUp } from
'lucide-react';
import { Alert } from '../lib/mockData';
interface AlertsPanelProps {
  alerts: Alert[];
}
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
export function AlertsPanel({ alerts }: AlertsPanelProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  return (
    <div className="flex flex-col h-1/2 border-b border-slate-200 dark:border-slate-800">
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex justify-between items-center">
        <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-red-500" />
          System Alerts
        </h3>
        <span className="bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 text-xs font-bold px-2 py-0.5 rounded-full">
          {alerts.length} Active
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {alerts.map((alert) =>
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
              {expandedId === alert.id &&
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
                      <button className="px-2 py-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
                        Acknowledge
                      </button>
                      <button className="px-2 py-1 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800/50 rounded hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors">
                        Create Ticket
                      </button>
                    </div>
                  </div>
                </motion.div>
            }
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>);

}