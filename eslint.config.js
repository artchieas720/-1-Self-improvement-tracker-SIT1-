const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const eslintPluginPrettierRecommended = require('eslint-plugin-prettier/recommended');

module.exports = defineConfig([
  expoConfig,
  eslintPluginPrettierRecommended,
  {
    ignores: ['dist/*', 'coverage/*', 'supabase/functions/*'],
  },
  {
    // NF11: domena to czyste funkcje TS, bez UI, Expo i klienta Supabase.
    files: ['src/domain/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                'react',
                'react-native',
                'react-native-*',
                'expo',
                'expo-*',
                '@supabase/*',
                '@react-native-async-storage/*',
              ],
              message: 'src/domain nie może zależeć od UI, Expo ani Supabase (NF11).',
            },
          ],
        },
      ],
    },
  },
]);
