import {defineConfig, globalIgnores} from 'eslint/config';
import js from '@eslint/js';
import globals from 'globals';

export default defineConfig(
  globalIgnores([
    'dist/',
    'closure-library/',
    'msg/scratch_msgs.js',
    'tests/jsunit/',
    'tests/workspace_svg/'
  ]),

  {
    files: ['**/*.{js,mjs}'],
    extends: [js.configs.recommended],
    rules: {
      'no-unused-vars': ['error', {
        args: 'none',
        caughtErrors: 'none',
        varsIgnorePattern: '^_',
        ignoreRestSiblings: true
      }]
    }
  },

  {
    files: ['*.js', 'core/**', 'blocks_*/**', 'msg/**'],
    ignores: ['webpack.config.js'],
    languageOptions: {
      // scratch-gui bundles this without transpiling it, so newer syntax would break older browsers
      ecmaVersion: 2020,
      sourceType: 'module',
      globals: globals.browser
    },
    rules: {
      // Common in the inherited Closure-era Blockly code
      'no-cond-assign': 'off',
      'no-redeclare': 'off',
      'no-prototype-builtins': 'off',
      'no-useless-assignment': 'off'
    }
  },

  {
    files: ['webpack.config.js'],
    languageOptions: {
      sourceType: 'commonjs',
      globals: globals.node
    }
  },
  {
    files: ['**/*.mjs'],
    languageOptions: {
      sourceType: 'module',
      globals: globals.nodeBuiltin
    }
  },
  {
    // Functions passed to page.evaluate() run in the browser
    files: ['tests/run_tests.mjs'],
    languageOptions: {
      globals: globals.browser
    }
  },

  {
    files: ['tests/**/*.js'],
    languageOptions: {
      sourceType: 'script',
      globals: {
        ...globals.browser,
        ...globals.mocha,
        Blockly: 'readonly',
        assert: 'readonly'
      }
    }
  },
  {
    files: ['tests/e2e/**/*.js'],
    ignores: ['tests/e2e/helpers.js'],
    languageOptions: {
      globals: {
        E2E: 'readonly'
      }
    }
  }
);
