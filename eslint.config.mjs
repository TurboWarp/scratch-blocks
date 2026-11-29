import js from '@eslint/js';
import globals from 'globals';

// We have a lot of legacy code that we want to get integrated here
// without having to make massive sweeping changes.

export default [
  {
    ignores: [
      'msg/**',
      'core/css.js',
      'tests/jsunit/**',
      'tests/workspace_svg/**',
      'closure-library/**',
      'dist/**',
      'webpack.config.js',
      'eslint.config.mjs'
    ]
  },
  js.configs.recommended,
  {
    languageOptions : {
      ecmaVersion: 2020,
      sourceType: 'module',
      globals: globals.browser
    },
    rules: {
      'curly': ['error', 'multi-line'],
      'no-unused-vars': ['error', {
        args: 'after-used',
        varsIgnorePattern: '^_',
        argsIgnorePattern: '^_',
        caughtErrors: 'none'
      }],
      'no-use-before-define': 'error',
      'no-cond-assign': 'off',
      'no-redeclare': 'off',
      'no-constant-condition': 'off',
      'no-prototype-builtins': 'off',
      'no-useless-assignment': 'off'
    }
  },
  {
    files: ['tests/e2e/**/*.js'],
    languageOptions: {
      sourceType: 'script',
      globals: {
        ...globals.mocha,
        Blockly: 'readonly',
        E2E: 'writable',
        assert: 'readonly'
      }
    }
  },
  {
    files: ['tests/run_tests.mjs'],
    languageOptions: {
      globals: globals.node
    }
  }
];
