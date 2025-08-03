import { queryClient } from '../../src/lib/queryClient';

describe('queryClient', () => {
  it('should be a valid QueryClient instance', () => {
    expect(queryClient).toBeDefined();
    expect(typeof queryClient).toBe('object');
    expect(queryClient.constructor.name).toBe('QueryClient');
  });

  it('should have correct default query options', () => {
    const defaultOptions = queryClient.getDefaultOptions();
    
    expect(defaultOptions.queries).toBeDefined();
    expect(defaultOptions.queries?.staleTime).toBe(5 * 60 * 1000); // 5 minutes
    expect(defaultOptions.queries?.gcTime).toBe(10 * 60 * 1000); // 10 minutes
    expect(defaultOptions.queries?.retry).toBe(3);
    expect(defaultOptions.queries?.refetchOnWindowFocus).toBe(false);
    expect(defaultOptions.queries?.refetchOnReconnect).toBe(true);
  });

  it('should have correct default mutation options', () => {
    const defaultOptions = queryClient.getDefaultOptions();
    
    expect(defaultOptions.mutations).toBeDefined();
    expect(defaultOptions.mutations?.retry).toBe(1);
  });

  it('should have exponential backoff retry delay function', () => {
    const defaultOptions = queryClient.getDefaultOptions();
    const retryDelay = defaultOptions.queries?.retryDelay;
    
    expect(typeof retryDelay).toBe('function');
    
    if (typeof retryDelay === 'function') {
      // Test exponential backoff
      expect(retryDelay(0, {} as any)).toBe(1000); // 2^0 * 1000 = 1000ms
      expect(retryDelay(1, {} as any)).toBe(2000); // 2^1 * 1000 = 2000ms
      expect(retryDelay(2, {} as any)).toBe(4000); // 2^2 * 1000 = 4000ms
      expect(retryDelay(3, {} as any)).toBe(8000); // 2^3 * 1000 = 8000ms
      
      // Test maximum delay cap
      expect(retryDelay(10, {} as any)).toBe(30000); // Should be capped at 30000ms
      expect(retryDelay(20, {} as any)).toBe(30000); // Should be capped at 30000ms
    }
  });

  it('should have proper cache configuration', () => {
    // Test that the query client can handle basic operations
    expect(() => {
      queryClient.setQueryData(['test'], 'test-data');
    }).not.toThrow();

    expect(queryClient.getQueryData(['test'])).toBe('test-data');
  });

  it('should handle query invalidation', () => {
    // Set some test data
    queryClient.setQueryData(['test-invalidation'], 'test-data');
    
    // Invalidate queries
    expect(() => {
      queryClient.invalidateQueries({ queryKey: ['test-invalidation'] });
    }).not.toThrow();
  });

  it('should handle query removal', () => {
    // Set some test data
    queryClient.setQueryData(['test-removal'], 'test-data');
    expect(queryClient.getQueryData(['test-removal'])).toBe('test-data');
    
    // Remove query
    queryClient.removeQueries({ queryKey: ['test-removal'] });
    expect(queryClient.getQueryData(['test-removal'])).toBeUndefined();
  });

  it('should handle query cache clearing', () => {
    // Set some test data
    queryClient.setQueryData(['test-clear-1'], 'data-1');
    queryClient.setQueryData(['test-clear-2'], 'data-2');
    
    expect(queryClient.getQueryData(['test-clear-1'])).toBe('data-1');
    expect(queryClient.getQueryData(['test-clear-2'])).toBe('data-2');
    
    // Clear all queries
    queryClient.clear();
    
    expect(queryClient.getQueryData(['test-clear-1'])).toBeUndefined();
    expect(queryClient.getQueryData(['test-clear-2'])).toBeUndefined();
  });

  it('should have proper query state management', () => {
    const queryKey = ['test-state'];
    
    // Initially no query state
    expect(queryClient.getQueryState(queryKey)).toBeUndefined();
    
    // Set query data
    queryClient.setQueryData(queryKey, 'test-data');
    
    // Should now have query state
    const queryState = queryClient.getQueryState(queryKey);
    expect(queryState).toBeDefined();
    expect(queryState?.data).toBe('test-data');
  });

  it('should handle multiple queries efficiently', () => {
    const queries = Array.from({ length: 100 }, (_, i) => [`test-${i}`]);
    
    // Set data for multiple queries
    queries.forEach((queryKey, index) => {
      queryClient.setQueryData(queryKey, `data-${index}`);
    });
    
    // Verify all queries have correct data
    queries.forEach((queryKey, index) => {
      expect(queryClient.getQueryData(queryKey)).toBe(`data-${index}`);
    });
    
    // Clear all test queries
    queries.forEach(queryKey => {
      queryClient.removeQueries({ queryKey });
    });
  });

  it('should handle query data updates', () => {
    const queryKey = ['test-update'];
    
    // Set initial data
    queryClient.setQueryData(queryKey, { count: 0 });
    expect(queryClient.getQueryData(queryKey)).toEqual({ count: 0 });
    
    // Update data using updater function
    queryClient.setQueryData(queryKey, (oldData: any) => ({
      ...oldData,
      count: oldData.count + 1
    }));
    
    expect(queryClient.getQueryData(queryKey)).toEqual({ count: 1 });
  });

  it('should handle error states', () => {
    const queryKey = ['test-error'];
    const error = new Error('Test error');
    
    // Set query data with error
    queryClient.setQueryData(queryKey, error);
    expect(queryClient.getQueryData(queryKey)).toBe(error);
  });

  it('should support query prefetching', () => {
    expect(() => {
      queryClient.prefetchQuery({
        queryKey: ['test-prefetch'],
        queryFn: () => Promise.resolve('prefetched-data'),
        staleTime: 1000
      });
    }).not.toThrow();
  });

  it('should have proper garbage collection settings', () => {
    const defaultOptions = queryClient.getDefaultOptions();
    
    // gcTime should be properly configured
    expect(defaultOptions.queries?.gcTime).toBe(10 * 60 * 1000);
    
    // Test that queries are properly garbage collected
    const queryKey = ['test-gc'];
    queryClient.setQueryData(queryKey, 'test-data');
    
    // Query should exist
    expect(queryClient.getQueryData(queryKey)).toBe('test-data');
    
    // Remove query to trigger garbage collection
    queryClient.removeQueries({ queryKey });
    expect(queryClient.getQueryData(queryKey)).toBeUndefined();
  });

  it('should handle concurrent query operations', async () => {
    const promises = Array.from({ length: 10 }, (_, i) => 
      Promise.resolve().then(() => {
        queryClient.setQueryData([`concurrent-${i}`], `data-${i}`);
        return queryClient.getQueryData([`concurrent-${i}`]);
      })
    );
    
    const results = await Promise.all(promises);
    
    results.forEach((result, index) => {
      expect(result).toBe(`data-${index}`);
    });
  });

  it('should maintain query cache integrity', () => {
    // Set multiple related queries
    queryClient.setQueryData(['leagues'], ['league1', 'league2']);
    queryClient.setQueryData(['leagueDetails', '1'], { id: '1', name: 'league1' });
    queryClient.setQueryData(['leagueDetails', '2'], { id: '2', name: 'league2' });
    
    // Verify all queries exist
    expect(queryClient.getQueryData(['leagues'])).toEqual(['league1', 'league2']);
    expect(queryClient.getQueryData(['leagueDetails', '1'])).toEqual({ id: '1', name: 'league1' });
    expect(queryClient.getQueryData(['leagueDetails', '2'])).toEqual({ id: '2', name: 'league2' });
    
    // Invalidate specific query
    queryClient.invalidateQueries({ queryKey: ['leagueDetails', '1'] });
    
    // Other queries should remain intact
    expect(queryClient.getQueryData(['leagues'])).toEqual(['league1', 'league2']);
    expect(queryClient.getQueryData(['leagueDetails', '2'])).toEqual({ id: '2', name: 'league2' });
  });
});
