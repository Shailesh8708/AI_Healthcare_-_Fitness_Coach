import React from 'react'

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo)
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null })
    if (this.props.onReset) {
      this.props.onReset()
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-6 md:p-8 m-4 rounded-3xl glass-card border border-rose-300 bg-gradient-to-br from-rose-50/90 to-white shadow-glass-elevated text-center space-y-4 max-w-lg mx-auto">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center text-3xl shadow-sm">
            ⚠️
          </div>
          <h3 className="text-xl font-display font-extrabold text-slate-900">
            {this.props.fallbackTitle || 'Display Refresh Required'}
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed font-medium">
            {this.props.fallbackMessage || 'A component encountered a temporary graphics or display issue. Click below to refresh this module.'}
          </p>
          {this.state.error?.message && (
            <div className="p-2.5 bg-rose-100/70 rounded-xl text-[11px] font-mono text-rose-800 text-left overflow-x-auto">
              {this.state.error.message}
            </div>
          )}
          <button
            onClick={this.handleReset}
            className="btn-vibrant-orange px-6 py-2.5 text-xs font-extrabold shadow-md hover:scale-105 transition-transform"
          >
            🔄 Reset & Reload Module
          </button>
        </div>
      )
    }

    return this.props.children
  }
}

