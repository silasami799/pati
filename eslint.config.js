// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    // Supabase Edge Functions Deno ile çalışır; Deno eklentisi denetler.
    ignores: ['dist/*', 'supabase/functions/**'],
  },
]);
