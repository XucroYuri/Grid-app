
import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';

export const LoginScreen: React.FC = () => {
  const { loginWithGoogle } = useAuth();
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    setError(null);
    try {
      await loginWithGoogle();
    } catch (err: any) {
      console.error(err);
      setError("Authentication failed. Please check your connection.");
      setIsLoggingIn(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[var(--md-sys-color-background)] relative overflow-hidden">
      {/* Tech Grid Background */}
      <div className="absolute inset-0 bg-[linear-gradient(var(--md-sys-color-outline-variant)_1px,transparent_1px),linear-gradient(90deg,var(--md-sys-color-outline-variant)_1px,transparent_1px)] [background-size:40px_40px]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,var(--md-sys-color-background)_100%)] pointer-events-none" />
      
      <div className="relative z-10 w-full max-w-sm p-6">
        <div className="bg-[var(--md-sys-color-surface)]/80 backdrop-blur-2xl border border-[var(--md-sys-color-outline-variant)] rounded-2xl shadow-2xl p-8 flex flex-col items-center text-center space-y-8 animate-in fade-in zoom-in-95 duration-500">
          
          <div className="space-y-4">
            <div className="w-16 h-16 bg-blue-600 rounded-xl flex items-center justify-center font-black text-3xl text-white shadow-xl shadow-blue-600/20 mx-auto">
              G
            </div>
            <div>
              <h1 className="text-xl font-bold text-[var(--md-sys-color-on-surface)] tracking-tight">Grid-Cine Director</h1>
              <p className="text-xs text-[var(--md-sys-color-on-surface-variant)] font-medium tracking-widest uppercase mt-2">Enterprise Storyboard System</p>
            </div>
          </div>

          <div className="w-full h-px bg-[var(--md-sys-color-outline-variant)]" />

          <div className="w-full space-y-4">
            <button
              onClick={handleLogin}
              disabled={isLoggingIn}
              className="group relative w-full flex items-center justify-center gap-3 bg-[var(--md-sys-color-surface-container-high)] hover:bg-[var(--md-sys-color-surface-container-highest)] text-[var(--md-sys-color-on-surface)] px-6 py-3.5 rounded-lg font-bold text-sm transition-all shadow-lg active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed border border-[var(--md-sys-color-outline-variant)]"
            >
              {isLoggingIn ? (
                <div className="w-4 h-4 border-2 border-[var(--md-sys-color-outline)] border-t-[var(--md-sys-color-primary)] rounded-full animate-spin" />
              ) : (
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    fill="#4285F4"
                  />
                  <path
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    fill="#34A853"
                  />
                  <path
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.26.81-.58z"
                    fill="#FBBC05"
                  />
                  <path
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    fill="#EA4335"
                  />
                </svg>
              )}
              <span>{isLoggingIn ? 'Connecting...' : 'Sign in with Google'}</span>
            </button>
            
            {error && (
              <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-medium animate-in slide-in-from-top-2">
                {error}
              </div>
            )}
          </div>

          <div className="text-[10px] text-[var(--md-sys-color-on-surface-variant)] font-medium leading-relaxed max-w-xs">
            Professional access only. 
            <br/>End-to-end encrypted session.
          </div>
        </div>
      </div>
    </div>
  );
};
