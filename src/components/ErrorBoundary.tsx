import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#FDF7F9] p-6">
          <div className="max-w-md rounded-2xl border border-[#EAD6DF] bg-white p-8 text-center shadow-sm">
            <h1 className="font-display text-2xl font-medium text-[#16225B]">
              Something went wrong
            </h1>
            <p className="mt-2 text-sm text-[#543746]">
              We encountered a temporary issue loading MEVIQUE. Please refresh the page to continue.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 min-h-[42px] rounded-lg bg-[#8E1742] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#701033] cursor-pointer"
            >
              Reload Storefront
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
