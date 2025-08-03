import { useState, useEffect } from 'react';

interface UseLazyImageOptions {
  threshold?: number;
  rootMargin?: string;
}

interface UseLazyImageReturn {
  isLoaded: boolean;
  hasError: boolean;
  isVisible: boolean;
}

export const useLazyImage = (
  ref: React.RefObject<HTMLElement | null>, 
  imageSrc: string,
  options: UseLazyImageOptions = {}
): UseLazyImageReturn => {
  const { threshold = 0.1, rootMargin = '50px' } = options;
  const [isVisible, setIsVisible] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const currentRef = ref.current;
    
    if (!currentRef) {
      return;
    }

    if (!('IntersectionObserver' in window)) {
      // Fallback for browsers without IntersectionObserver
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.target === currentRef) {
            if (entry.isIntersecting) {
              setIsVisible(true);
              observer.unobserve(currentRef);
            } else {
              setIsVisible(false);
            }
          }
        });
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
  }, [ref, threshold, rootMargin]);

  useEffect(() => {
    if (!isVisible || !imageSrc) {
      return;
    }

    const img = new Image();
    
    img.onload = () => {
      setIsLoaded(true);
      setHasError(false);
    };

    img.onerror = () => {
      setIsLoaded(false);
      setHasError(true);
    };
    
    img.src = imageSrc;

    return () => {
      img.onload = null;
      img.onerror = null;
    };
  }, [isVisible, imageSrc]);

  return {
    isLoaded,
    hasError,
    isVisible,
  };
};
