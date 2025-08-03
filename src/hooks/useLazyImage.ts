import { useState, useEffect, useRef } from 'react';

interface UseLazyImageOptions {
  threshold?: number;
  rootMargin?: string;
}

interface UseLazyImageReturn {
  imageRef: React.RefObject<HTMLDivElement>;
  isInView: boolean;
  imageLoaded: boolean;
  imageError: boolean;
  setImageLoaded: (loaded: boolean) => void;
  setImageError: (error: boolean) => void;
}

export const useLazyImage = (options: UseLazyImageOptions = {}): UseLazyImageReturn => {
  const { threshold = 0.1, rootMargin = '50px' } = options;
  const [isInView, setIsInView] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const imageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const currentRef = imageRef.current;
    
    if (!currentRef || !('IntersectionObserver' in window)) {
      // Fallback for browsers without IntersectionObserver
      setIsInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      {
        threshold,
        rootMargin,
      }
    );

    observer.observe(currentRef);

    return () => {
      observer.disconnect();
    };
  }, [threshold, rootMargin]);

  return {
    imageRef: imageRef as React.RefObject<HTMLDivElement>,
    isInView,
    imageLoaded,
    imageError,
    setImageLoaded,
    setImageError,
  };
};
