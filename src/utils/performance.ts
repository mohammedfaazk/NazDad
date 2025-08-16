import React from 'react';
import { InteractionManager, Platform } from 'react-native';

/**
 * Performance monitoring and optimization utilities
 */

// Performance timing utilities
export class PerformanceMonitor {
  private static timers: Map<string, number> = new Map();
  private static metrics: Map<string, number[]> = new Map();

  static startTimer(label: string): void {
    this.timers.set(label, Date.now());
  }

  static endTimer(label: string): number | null {
    const startTime = this.timers.get(label);
    if (!startTime) {
      console.warn(`Timer "${label}" was not started`);
      return null;
    }

    const duration = Date.now() - startTime;
    this.timers.delete(label);
    
    // Store metric for analysis
    const existing = this.metrics.get(label) || [];
    existing.push(duration);
    this.metrics.set(label, existing);

    if (__DEV__) {
      console.log(`⏱️ ${label}: ${duration}ms`);
    }

    return duration;
  }

  static getAverageTime(label: string): number | null {
    const metrics = this.metrics.get(label);
    if (!metrics || metrics.length === 0) return null;

    const sum = metrics.reduce((acc, time) => acc + time, 0);
    return sum / metrics.length;
  }

  static getMetrics(): Record<string, { count: number; average: number; total: number }> {
    const result: Record<string, { count: number; average: number; total: number }> = {};
    
    this.metrics.forEach((times, label) => {
      const total = times.reduce((acc, time) => acc + time, 0);
      result[label] = {
        count: times.length,
        average: total / times.length,
        total,
      };
    });

    return result;
  }

  static clearMetrics(): void {
    this.metrics.clear();
    this.timers.clear();
  }
}

// Debounce utility for performance optimization
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: NodeJS.Timeout;
  
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func.apply(null, args), delay);
  };
}

// Throttle utility for performance optimization
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;
  
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func.apply(null, args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

// Run after interactions for better performance
export function runAfterInteractions(callback: () => void): void {
  InteractionManager.runAfterInteractions(() => {
    // Use requestAnimationFrame for smooth animations
    requestAnimationFrame(callback);
  });
}

// Memory monitoring utilities
export class MemoryMonitor {
  private static readonly MAX_MEMORY_THRESHOLD = 50 * 1024 * 1024; // 50MB

  static logMemoryUsage(label?: string): void {
    if (__DEV__ && Platform.OS === 'ios') {
      // iOS specific memory monitoring
      try {
        const memory = (performance as any).memory;
        if (memory) {
          console.log(`📊 Memory Usage ${label ? `[${label}]` : ''}:`, {
            used: `${(memory.usedJSHeapSize / 1024 / 1024).toFixed(2)}MB`,
            total: `${(memory.totalJSHeapSize / 1024 / 1024).toFixed(2)}MB`,
            limit: `${(memory.jsHeapSizeLimit / 1024 / 1024).toFixed(2)}MB`,
          });
        }
      } catch (error) {
        console.warn('Memory monitoring not available:', error);
      }
    }
  }

  static checkMemoryPressure(): boolean {
    try {
      const memory = (performance as any).memory;
      if (memory) {
        return memory.usedJSHeapSize > this.MAX_MEMORY_THRESHOLD;
      }
    } catch {
      // Fallback for when memory API is not available
    }
    return false;
  }

  static cleanup(): void {
    // Force garbage collection in development
    if (__DEV__ && global.gc) {
      global.gc();
      this.logMemoryUsage('After GC');
    }
  }
}

// Bundle size optimization utilities
export const BundleOptimizer = {
  // Lazy import utility
  lazyImport: <T>(importFunc: () => Promise<T>) => {
    let modulePromise: Promise<T> | null = null;
    
    return (): Promise<T> => {
      if (!modulePromise) {
        modulePromise = importFunc();
      }
      return modulePromise;
    };
  },

  // Code splitting utility
  loadChunk: async (chunkName: string, importFunc: () => Promise<any>) => {
    PerformanceMonitor.startTimer(`chunk_${chunkName}`);
    
    try {
      const module = await importFunc();
      PerformanceMonitor.endTimer(`chunk_${chunkName}`);
      return module;
    } catch (error) {
      PerformanceMonitor.endTimer(`chunk_${chunkName}`);
      console.error(`Failed to load chunk ${chunkName}:`, error);
      throw error;
    }
  },
};

// React Native specific optimizations
export const RNOptimizations = {
  // Optimize FlatList performance
  flatListOptimizations: {
    removeClippedSubviews: true,
    maxToRenderPerBatch: 10,
    windowSize: 10,
    initialNumToRender: 10,
    updateCellsBatchingPeriod: 100,
    getItemLayout: (data: any[], index: number) => ({
      length: 80, // Estimated item height
      offset: 80 * index,
      index,
    }),
  },

  // Image optimization
  imageOptimizations: {
    resizeMode: 'cover' as const,
    cache: 'force-cache' as const,
    priority: 'high' as const,
  },

  // Text optimization
  textOptimizations: {
    allowFontScaling: false,
    maxFontSizeMultiplier: 1.2,
  },
};

// Network request optimization
export class NetworkOptimizer {
  private static cache = new Map<string, { data: any; timestamp: number; ttl: number }>();

  static async request<T>(
    key: string,
    requestFunc: () => Promise<T>,
    ttl: number = 5 * 60 * 1000 // 5 minutes default
  ): Promise<T> {
    // Check cache first
    const cached = this.cache.get(key);
    if (cached && Date.now() - cached.timestamp < cached.ttl) {
      return cached.data;
    }

    // Make request
    PerformanceMonitor.startTimer(`network_${key}`);
    try {
      const data = await requestFunc();
      PerformanceMonitor.endTimer(`network_${key}`);
      
      // Cache the result
      this.cache.set(key, {
        data,
        timestamp: Date.now(),
        ttl,
      });

      return data;
    } catch (error) {
      PerformanceMonitor.endTimer(`network_${key}`);
      throw error;
    }
  }

  static clearCache(): void {
    this.cache.clear();
  }

  static cleanupExpiredCache(): void {
    const now = Date.now();
    for (const [key, value] of this.cache.entries()) {
      if (now - value.timestamp > value.ttl) {
        this.cache.delete(key);
      }
    }
  }
}

// Performance hooks for React components
export const usePerformanceMonitor = (componentName: string) => {
  const startTime = React.useRef<number>();

  React.useEffect(() => {
    startTime.current = Date.now();
    PerformanceMonitor.startTimer(`component_${componentName}`);

    return () => {
      PerformanceMonitor.endTimer(`component_${componentName}`);
    };
  }, [componentName]);

  const trackAction = React.useCallback((actionName: string) => {
    PerformanceMonitor.startTimer(`${componentName}_${actionName}`);
    
    return () => {
      PerformanceMonitor.endTimer(`${componentName}_${actionName}`);
    };
  }, [componentName]);

  return { trackAction };
};

// Export all utilities
export default {
  PerformanceMonitor,
  MemoryMonitor,
  BundleOptimizer,
  RNOptimizations,
  NetworkOptimizer,
  debounce,
  throttle,
  runAfterInteractions,
  usePerformanceMonitor,
};