const {getDefaultConfig, mergeConfig} = require('@react-native/metro-config');

/**
 * Metro configuration for React Native
 * Optimized for performance and bundle size
 * https://facebook.github.io/metro/docs/configuration
 *
 * @type {import('metro-config').MetroConfig}
 */
const config = {
  transformer: {
    // Enable Hermes for better performance
    hermesCommand: 'hermes',
    minifierPath: 'metro-minify-terser',
    minifierConfig: {
      // Minification options for smaller bundle size
      mangle: {
        keep_fnames: true, // Keep function names for better debugging
      },
      output: {
        ascii_only: true,
        quote_style: 3,
        wrap_iife: true,
      },
      sourceMap: {
        includeSources: false,
      },
      toplevel: false,
      compress: {
        // Aggressive compression for production
        drop_console: false, // Remove console.log in production
        drop_debugger: true,
        reduce_vars: true,
        collapse_vars: true,
        sequences: true,
        dead_code: true,
        evaluate: true,
        if_return: true,
        join_vars: true,
        unsafe: false,
      },
    },
    // Experimental features for better performance
    experimentalImportSupport: true,
    unstable_allowRequireContext: true,
    // SVG support
    babelTransformerPath: require.resolve('react-native-svg-transformer'),
  },
  resolver: {
    // Asset extensions
    assetExts: [
      'bmp',
      'gif',
      'jpg',
      'jpeg',
      'png',
      'psd',
      'webp',
      'm4v',
      'mov',
      'mp4',
      'mpeg',
      'mpg',
      'webm',
      'aac',
      'aiff',
      'caf',
      'm4a',
      'mp3',
      'wav',
      'html',
      'pdf',
      'yaml',
      'yml',
      'ttf',
      'otf',
      'woff',
      'woff2',
    ],
    // Source extensions
    sourceExts: ['js', 'jsx', 'ts', 'tsx', 'json', 'svg'],
    // Platform-specific extensions
    platforms: ['ios', 'android', 'native', 'web'],
    // Module resolution
    alias: {
      '@': './src',
      '@components': './src/components',
      '@screens': './src/screens',
      '@services': './src/services',
      '@utils': './src/utils',
      '@types': './src/types',
      '@store': './src/store',
      '@constants': './src/constants',
      '@assets': './src/assets',
    },
  },
  serializer: {
    // Bundle splitting and optimization
    createModuleIdFactory: function () {
      return function (path) {
        // Create consistent module IDs for better caching
        let name = path.substr(path.lastIndexOf('/') + 1);
        // Remove file extension
        name = name.replace(/\.[^/.]+$/, '');
        return name;
      };
    },
    // Module filtering for optimization
    // Optimize bundle for smaller size
    getModulesRunBeforeMainModule: () => [
      require.resolve('react-native/Libraries/Core/InitializeCore'),
    ],
    // Advanced bundle optimization
    processModuleFilter: (module) => {
      // Filter out development-only modules in production
      // Filter out test files and development dependencies
      if (module.path.includes('__tests__')) {
        return false;
      }
      if (module.path.includes('.test.')) {
        return false;
      }
      if (module.path.includes('.spec.')) {
        return false;
      }
      if (module.path.includes('flipper')) {
        return false;
      }
      return true;
    },
  },
  server: {
    // Development server optimization
    port: 8081,
  },
  cacheStores: [
    // Use file system cache for faster rebuilds
    {
      store: 'fs',
      options: {
        cacheDirectory: '.metro-cache',
      },
    },
  ],
  watchFolders: [
    // Watch additional folders for changes
    './src',
    './node_modules',
  ],
  // Cache configuration for faster builds
  cacheVersion: '1.0',
  resetCache: false,
  // Performance optimizations
  maxWorkers: require('os').cpus().length,
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);