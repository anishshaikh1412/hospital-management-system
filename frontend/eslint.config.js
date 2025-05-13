// eslint.config.js
import js from "@eslint/js";
import importPlugin from "eslint-plugin-import";
import jsxA11yPlugin from "eslint-plugin-jsx-a11y";
import promisePlugin from "eslint-plugin-promise";
import reactPlugin from "eslint-plugin-react";
import reactHooksPlugin from "eslint-plugin-react-hooks";
import simpleImportSortPlugin from "eslint-plugin-simple-import-sort";
import sonarjsPlugin from "eslint-plugin-sonarjs";
import unusedImportsPlugin from "eslint-plugin-unused-imports";

export default [
  js.configs.recommended,

  {
    files: ["**/*.{js,jsx}"],
    plugins: {
      react: reactPlugin,
      "react-hooks": reactHooksPlugin,
      import: importPlugin,
      "jsx-a11y": jsxA11yPlugin,
      sonarjs: sonarjsPlugin,
      promise: promisePlugin,
      "simple-import-sort": simpleImportSortPlugin,
      "unused-imports": unusedImportsPlugin,
    },
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
      globals: {
        window: "readonly",
        document: "readonly",
        localStorage: "readonly",
        fetch: "readonly",
        console: "readonly",
        setTimeout: "readonly",
        clearTimeout: "readonly",
        setInterval: "readonly",
        clearInterval: "readonly",
        React: "readonly",
        URLSearchParams: "readonly",
      },
    },
    settings: {
      react: {
        version: "detect",
      },
      "import/resolver": {
        node: {
          extensions: [".js", ".jsx"],
        },
      },
    },
    rules: {      
      /**
       * ✅ React Best Practices
       */
      "react/react-in-jsx-scope": "off", // React 17+
      "react/jsx-uses-react": "off", // Not required for React 17+
      "react/jsx-uses-vars": "error",
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "warn",
      "react/jsx-pascal-case": [
        "error",
        {
          allowAllCaps: true,
          ignore: [],
        },
      ],
      "react/jsx-no-useless-fragment": "warn",
      "react/no-array-index-key": "warn",
      "react/prop-types": "off",
      "react/jsx-key": "error",
      "react/no-unstable-nested-components": ["warn", { allowAsProps: true }],

      /**
       * ✅ Import Rules
       */
      "import/order": [
        "warn",
        {
          groups: [
            "builtin",
            "external",
            "internal",
            "parent",
            "sibling",
            "index",
            "object",
            "type",
          ],         
          alphabetize: {
            order: "asc",
            caseInsensitive: true,
          },
        },
      ],
      "import/no-unresolved": "error",
      "import/no-duplicates": "error",
      "simple-import-sort/imports": "warn",
      "simple-import-sort/exports": "warn",

      /**
       * ✅ Code Quality (SonarJS)
       */
      "sonarjs/cognitive-complexity": ["error", 15],
      "sonarjs/no-duplicate-string": ["error", { threshold: 5 }],
      "sonarjs/no-identical-functions": "error",
      "sonarjs/no-nested-template-literals": "warn",

      /**
       * ✅ Promise Handling
       */
      "promise/always-return": "warn",
      "promise/no-return-wrap": "error",
      "promise/param-names": "error",
      "promise/catch-or-return": "warn",
      "promise/no-new-statics": "error",
      "promise/no-return-in-finally": "error",

      /**
       * ✅ Accessibility (JSX-a11y)
       */
      "jsx-a11y/alt-text": "error",
      "jsx-a11y/anchor-has-content": "error",
      "jsx-a11y/aria-props": "error",      
      "jsx-a11y/no-redundant-roles": "warn",

      /**
       * ✅ Unused Imports/Variables Cleanup
       */
      "unused-imports/no-unused-imports": "error",
      "unused-imports/no-unused-vars": [
        "warn",
        {
          vars: "all",
          varsIgnorePattern: "^_",
          args: "after-used",
          argsIgnorePattern: "^_",
        },
      ],

      /**
       * ✅ General Best Practices
       */
      camelcase: ["error", { properties: "always" }],
      "no-console": ["warn", { allow: ["warn", "error"] }],
      "no-debugger": "error",
      "no-unused-vars": ["warn", { argsIgnorePattern: "^_" }],
      "prefer-const": "error",
      "no-var": "error",
      "no-duplicate-imports": "error",
      "no-multi-spaces": "warn",
      "no-unreachable": "error",
      "no-unused-expressions": ["warn", { allowShortCircuit: true }],
    },
  },

  // Ignore patterns
  {
    ignores: ["dist/", "node_modules/", "public/", "build/"],
  },
];
