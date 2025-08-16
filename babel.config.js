module.exports = {
  presets: [
    [
      'module:metro-react-native-babel-preset',
      {
        unstable_transformProfile: 'hermes-stable',
      },
    ],
  ],
  plugins: [
    [
      'module-resolver',
      {
        root: ['./src'],
        extensions: ['.ios.js', '.android.js', '.js', '.ts', '.tsx', '.json'],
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
    ],
    // React Native Reanimated plugin (must be last)
    'react-native-reanimated/plugin',
  ],
  env: {
    production: {
      plugins: [
        // Remove console.log statements in production
        [
          'transform-remove-console',
          {
            exclude: ['error', 'warn'],
          },
        ],
        // Inline environment variables
        [
          'inline-dotenv',
          {
            path: '.env.production',
          },
        ],
      ],
    },
    development: {
      plugins: [
        // Inline environment variables for development
        [
          'inline-dotenv',
          {
            path: '.env',
          },
        ],
      ],
    },
  },
};