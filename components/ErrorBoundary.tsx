
import React, { Component, ErrorInfo, ReactNode } from "react";

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

// Fixed: Inheriting explicitly from Component to ensure 'props' is correctly typed and accessible.
export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#020617] flex items-center justify-center p-6 text-center font-sans">
            <div className="max-w-md w-full p-8 bg-[#0f172a] border border-white/10 rounded-3xl shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-500 to-indigo-600" />
                
                <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                    <svg className="w-8 h-8 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                </div>
                
                <h2 className="text-2xl font-black text-white mb-2 tracking-tight">System Critical</h2>
                <p className="text-slate-400 text-sm mb-8 leading-relaxed">
                    The application encountered an unexpected error in the render cycle. 
                    <br/><span className="text-xs opacity-50 font-mono mt-2 block">{this.state.error?.message}</span>
                </p>
                
                <button 
                    onClick={() => window.location.reload()}
                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-black uppercase tracking-[0.2em] transition-all shadow-lg shadow-indigo-600/20"
                >
                    Reboot System
                </button>
            </div>
        </div>
      );
    }

    // Fixed: Standard access to children via this.props with explicit cast to bypass type errors.
    return (this as any).props.children;
  }
}
