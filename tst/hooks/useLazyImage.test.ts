import { renderHook, act } from '@testing-library/react';
import { useLazyImage } from '../../src/hooks/useLazyImage';

// Mock IntersectionObserver
const mockIntersectionObserver = jest.fn();
const mockObserve = jest.fn();
const mockUnobserve = jest.fn();
const mockDisconnect = jest.fn();

mockIntersectionObserver.mockReturnValue({
  observe: mockObserve,
  unobserve: mockUnobserve,
  disconnect: mockDisconnect,
});

Object.defineProperty(window, 'IntersectionObserver', {
  writable: true,
  configurable: true,
  value: mockIntersectionObserver,
});

Object.defineProperty(global, 'IntersectionObserver', {
  writable: true,
  configurable: true,
  value: mockIntersectionObserver,
});

// Mock Image constructor
const mockImage = {
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
  src: '',
  onload: null as (() => void) | null,
  onerror: null as (() => void) | null,
};

Object.defineProperty(global, 'Image', {
  writable: true,
  configurable: true,
  value: jest.fn(() => mockImage),
});

describe('useLazyImage', () => {
  const mockRef = { current: document.createElement('div') };

  beforeEach(() => {
    jest.clearAllMocks();
    mockImage.addEventListener.mockClear();
    mockImage.removeEventListener.mockClear();
    mockImage.src = '';
    mockImage.onload = null;
    mockImage.onerror = null;
  });

  it('should initialize with correct default state', () => {
    const { result } = renderHook(() => 
      useLazyImage(mockRef, 'https://example.com/image.jpg')
    );

    expect(result.current.isLoaded).toBe(false);
    expect(result.current.hasError).toBe(false);
    expect(result.current.isVisible).toBe(false);
  });

  it('should set up IntersectionObserver with correct options', () => {
    const options = { threshold: 0.5, rootMargin: '50px' };
    
    renderHook(() => 
      useLazyImage(mockRef, 'https://example.com/image.jpg', options)
    );

    expect(mockIntersectionObserver).toHaveBeenCalledWith(
      expect.any(Function),
      options
    );
    expect(mockObserve).toHaveBeenCalledWith(mockRef.current);
  });

  it('should use default options when none provided', () => {
    renderHook(() => 
      useLazyImage(mockRef, 'https://example.com/image.jpg')
    );

    expect(mockIntersectionObserver).toHaveBeenCalledWith(
      expect.any(Function),
      { threshold: 0.1, rootMargin: '50px' }
    );
  });

  it('should handle element becoming visible', () => {
    const { result } = renderHook(() => 
      useLazyImage(mockRef, 'https://example.com/image.jpg')
    );

    // Get the callback passed to IntersectionObserver
    const callback = mockIntersectionObserver.mock.calls[0][0];

    // Simulate element becoming visible
    act(() => {
      callback([{ isIntersecting: true, target: mockRef.current }]);
    });

    expect(result.current.isVisible).toBe(true);
    expect(mockImage.src).toBe('https://example.com/image.jpg');
  });

  it('should handle successful image load', () => {
    const { result } = renderHook(() => 
      useLazyImage(mockRef, 'https://example.com/image.jpg')
    );

    // Make element visible first
    const callback = mockIntersectionObserver.mock.calls[0][0];
    act(() => {
      callback([{ isIntersecting: true, target: mockRef.current }]);
    });

    // Simulate successful image load
    act(() => {
      if (mockImage.onload) {
        mockImage.onload();
      }
    });

    expect(result.current.isLoaded).toBe(true);
    expect(result.current.hasError).toBe(false);
  });

  it('should handle image load error', () => {
    const { result } = renderHook(() => 
      useLazyImage(mockRef, 'https://example.com/invalid-image.jpg')
    );

    // Make element visible first
    const callback = mockIntersectionObserver.mock.calls[0][0];
    act(() => {
      callback([{ isIntersecting: true, target: mockRef.current }]);
    });

    // Simulate image load error
    act(() => {
      if (mockImage.onerror) {
        mockImage.onerror();
      }
    });

    expect(result.current.isLoaded).toBe(false);
    expect(result.current.hasError).toBe(true);
  });

  it('should not load image when not visible', () => {
    renderHook(() => 
      useLazyImage(mockRef, 'https://example.com/image.jpg')
    );

    // Don't trigger visibility
    expect(mockImage.src).toBe('');
  });

  it('should handle element becoming invisible after being visible', () => {
    const { result } = renderHook(() => 
      useLazyImage(mockRef, 'https://example.com/image.jpg')
    );

    const callback = mockIntersectionObserver.mock.calls[0][0];

    // Make visible
    act(() => {
      callback([{ isIntersecting: true, target: mockRef.current }]);
    });

    expect(result.current.isVisible).toBe(true);

    // Make invisible
    act(() => {
      callback([{ isIntersecting: false, target: mockRef.current }]);
    });

    expect(result.current.isVisible).toBe(false);
  });

  it('should handle multiple intersection entries', () => {
    const { result } = renderHook(() => 
      useLazyImage(mockRef, 'https://example.com/image.jpg')
    );

    const callback = mockIntersectionObserver.mock.calls[0][0];

    // Simulate multiple entries with our target being visible
    act(() => {
      callback([
        { isIntersecting: false, target: document.createElement('div') },
        { isIntersecting: true, target: mockRef.current },
        { isIntersecting: false, target: document.createElement('div') },
      ]);
    });

    expect(result.current.isVisible).toBe(true);
  });

  it('should ignore intersection entries for different targets', () => {
    const { result } = renderHook(() => 
      useLazyImage(mockRef, 'https://example.com/image.jpg')
    );

    const callback = mockIntersectionObserver.mock.calls[0][0];

    // Simulate intersection for different element
    act(() => {
      callback([{ isIntersecting: true, target: document.createElement('div') }]);
    });

    expect(result.current.isVisible).toBe(false);
  });

  it('should cleanup on unmount', () => {
    const { unmount } = renderHook(() => 
      useLazyImage(mockRef, 'https://example.com/image.jpg')
    );

    unmount();

    expect(mockDisconnect).toHaveBeenCalled();
  });

  it('should handle null ref', () => {
    const nullRef = { current: null } as React.RefObject<HTMLElement>;
    
    const { result } = renderHook(() => 
      useLazyImage(nullRef, 'https://example.com/image.jpg')
    );

    expect(result.current.isLoaded).toBe(false);
    expect(result.current.hasError).toBe(false);
    expect(result.current.isVisible).toBe(false);
    expect(mockObserve).not.toHaveBeenCalled();
  });

  it('should handle empty image source', () => {
    const { result } = renderHook(() => 
      useLazyImage(mockRef, '')
    );

    const callback = mockIntersectionObserver.mock.calls[0][0];

    // Make element visible
    act(() => {
      callback([{ isIntersecting: true, target: mockRef.current }]);
    });

    expect(result.current.isVisible).toBe(true);
    expect(mockImage.src).toBe('');
  });

  it('should handle changing image source', () => {
    const { result, rerender } = renderHook(
      ({ src }) => useLazyImage(mockRef, src),
      { initialProps: { src: 'https://example.com/image1.jpg' } }
    );

    const callback = mockIntersectionObserver.mock.calls[0][0];

    // Make visible and load first image
    act(() => {
      callback([{ isIntersecting: true, target: mockRef.current }]);
    });

    expect(mockImage.src).toBe('https://example.com/image1.jpg');

    // Change image source
    rerender({ src: 'https://example.com/image2.jpg' });

    // Should reset state and load new image
    expect(result.current.isLoaded).toBe(false);
    expect(result.current.hasError).toBe(false);
    expect(mockImage.src).toBe('https://example.com/image2.jpg');
  });

  it('should handle IntersectionObserver not being available', () => {
    // Temporarily remove IntersectionObserver
    const originalIntersectionObserver = window.IntersectionObserver;
    // @ts-ignore
    delete window.IntersectionObserver;

    const { result } = renderHook(() => 
      useLazyImage(mockRef, 'https://example.com/image.jpg')
    );

    // Should fallback to loading immediately
    expect(result.current.isVisible).toBe(true);
    expect(mockImage.src).toBe('https://example.com/image.jpg');

    // Restore IntersectionObserver
    window.IntersectionObserver = originalIntersectionObserver;
  });
});
