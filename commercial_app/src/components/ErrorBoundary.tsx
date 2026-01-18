import React, { Component, ErrorInfo, ReactNode } from "react";


interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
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
        <div className="min-h-screen flex flex-col items-center justify-center text-center px-4 bg-gray-50">
          <h1 className="font-display text-4xl text-red-500 mb-4">Something went wrong.</h1>
          <p className="text-gray-600 mb-8 max-w-md">
            We apologize for the inconvenience. Please try reloading the page.
          </p>
          
          <div className="flex gap-4">
            <button 
                onClick={() => window.location.reload()}
                className="bg-navy-900 text-white px-6 py-2 rounded-sm uppercase tracking-widest hover:bg-navy-800 transition-colors"
            >
                Reload Page
            </button>
            <a 
                href="/"
                className="border border-navy-900 text-navy-900 px-6 py-2 rounded-sm uppercase tracking-widest hover:bg-gray-100 transition-colors"
            >
                Go Home
            </a>
          </div>
          
          {import.meta.env.DEV && (
              <pre className="mt-8 p-4 bg-gray-200 rounded text-left overflow-auto max-w-2xl text-xs text-red-700">
                  {this.state.error?.toString()}
              </pre>
          )}
        </div>
      );
    }

    return this.props.children;
  }
}
