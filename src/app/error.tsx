'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/button';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center">
      <div className="p-4 bg-red-50 rounded-full mb-6">
        <svg
          className="w-12 h-12 text-red-600"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 15c-.77 1.333.192 3 1.732 3z"
          />
        </svg>
      </div>
      <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight sm:text-4xl">
        Something went wrong
      </h1>
      <p className="mt-4 text-lg text-gray-600 max-w-md mx-auto">
        A system fault has been detected. Our technical team has been notified. 
        Please try again or return to the dashboard.
      </p>
      <div className="mt-8 flex gap-4 justify-center">
        <Button
          onClick={() => reset()}
          variant="default"
          className="bg-black text-white px-8 py-6 rounded-2xl font-bold hover:scale-105 transition-all"
        >
          Try Again
        </Button>
        <Button
          onClick={() => window.location.href = '/'}
          variant="outline"
          className="px-8 py-6 rounded-2xl font-bold border-2 border-black hover:bg-gray-50 transition-all"
        >
          Go Home
        </Button>
      </div>
      {error.digest && (
        <p className="mt-8 text-xs text-gray-400 font-mono">
          Error Digest: {error.digest}
        </p>
      )}
    </div>
  );
}
