import js from '@eslint/js';
import stylistic from '@stylistic/eslint-plugin';
import globals from 'globals';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactPlugin from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import tseslint from 'typescript-eslint';
import { defineConfig } from 'eslint/config';

export default defineConfig([
    {
        ignores: ['**/dist/**', '**/dev-dist/**', '**/coverage/**', '**/node_modules/**'],
    },
    {
        files: ['packages/**/*.{ts,tsx}'],
        extends: [
            js.configs.recommended,
            ...tseslint.configs.strict,
            reactPlugin.configs.flat.recommended,
            reactPlugin.configs.flat['jsx-runtime'],
            jsxA11y.flatConfigs.recommended,
        ],
        languageOptions: {
            ecmaVersion: 2022,
            globals: globals.browser,
        },
        settings: {
            react: {
                version: 'detect',
            },
        },
        plugins: {
            '@stylistic': stylistic,
            'react-hooks': reactHooks,
            'react-refresh': reactRefresh,
        },
        rules: {
            ...reactHooks.configs.recommended.rules,
            '@stylistic/indent': ['error', 4],
            '@stylistic/jsx-indent': ['error', 4],
            '@stylistic/jsx-indent-props': ['error', 4],
            '@stylistic/no-tabs': 'error',
            '@typescript-eslint/no-explicit-any': 'error',
            '@typescript-eslint/no-non-null-assertion': 'error',
            '@typescript-eslint/consistent-type-definitions': ['error', 'interface'],
            'react/forbid-dom-props': [
                'error',
                {
                    forbid: [
                        {
                            propName: 'style',
                            message:
                                'Inline JSX style attributes are disallowed. Use LESS variables in a .module.less file.',
                        },
                    ],
                },
            ],
            'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
            'no-restricted-imports': [
                'error',
                {
                    paths: [
                        {
                            name: 'react-redux',
                            importNames: ['useDispatch', 'useSelector'],
                            message:
                                'Use pre-typed useAppDispatch and useAppSelector hooks instead of raw react-redux hooks.',
                        },
                    ],
                },
            ],
        },
    },
    {
        files: ['packages/common/**/*.{ts,tsx}'],
        rules: {
            'no-restricted-imports': [
                'error',
                {
                    patterns: [
                        {
                            group: [
                                '@superapp/integration*',
                                '@superapp/dashboard*',
                                '@superapp/webwatch*',
                                '@superapp/application*',
                            ],
                            message:
                                'Common package must never import from Integration, feature modules, or Application.',
                        },
                    ],
                },
            ],
        },
    },
    {
        files: ['packages/*/src/store/hooks.ts'],
        rules: {
            'no-restricted-imports': 'off',
        },
    },
]);
