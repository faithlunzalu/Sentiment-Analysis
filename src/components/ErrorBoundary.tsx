import React from 'react'
import { notify } from '../lib/toast'

type Props = { children: React.ReactNode }
type State = { hasError: boolean; errorMessage?: string }

export class ErrorBoundary extends React.Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(error: unknown): State {
    return {
      hasError: true,
      errorMessage: error instanceof Error ? error.message : 'Unexpected error',
    }
  }

  componentDidCatch(error: unknown) {
    notify.error('Unexpected error', error instanceof Error ? error.message : 'Unexpected error')
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <div className="min-h-screen bg-slate-100 dark:bg-slate-900 flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl p-6">
          <h1 className="text-base font-bold text-slate-900 dark:text-white">
            Something went wrong
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
            {this.state.errorMessage}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-3 py-2 text-xs font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-700 transition-colors"
          >
            Reload
          </button>
        </div>
      </div>
    )
  }
}

