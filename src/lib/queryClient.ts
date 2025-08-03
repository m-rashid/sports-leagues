import { QueryClient } from '@tanstack/react-query';

// Configuration based on an API limit of 30 requests per minute
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 10 * 60 * 1000, // 10 minutes
      gcTime: 30 * 60 * 1000, // 30 minutes
      retry: 2, // Low to avoid hitting request limits
      retryDelay: (attemptIndex) => Math.min(2000 * 2 ** attemptIndex, 30000),
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
    },
    mutations: {
      retry: 1,
      retryDelay: 5000, // 5 second delay between mutation retries
    },
  },
});
