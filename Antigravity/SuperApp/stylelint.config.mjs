export default {
    extends: ['stylelint-config-standard'],
    customSyntax: 'postcss-less',
    rules: {
        'max-nesting-depth': 3,
        'selector-class-pattern': null,
        'custom-property-pattern': null,
        'at-rule-no-unknown': [
            true,
            {
                ignoreAtRules: ['import'],
            },
        ],
        'function-no-unknown': [
            true,
            {
                ignoreFunctions: ['env'],
            },
        ],
        'import-notation': 'string',
        'media-query-no-invalid': null,
        'declaration-property-value-no-unknown': null,
        'declaration-empty-line-before': null,
        'custom-property-empty-line-before': null,
        'color-no-hex': true,
        'function-disallowed-list': ['rgb', 'rgba', 'hsl', 'hsla'],
        'declaration-property-value-disallowed-list': {
            '/.*/': ['/\\b\\d+(\\.\\d+)?(px|rem|em)\\b/'],
        },
    },
    overrides: [
        {
            files: [
                'packages/common/src/styles/variables.less',
                'packages/common/src/styles/themes.less',
            ],
            rules: {
                'color-no-hex': null,
                'color-hex-length': null,
                'color-function-notation': null,
                'alpha-value-notation': null,
                'function-disallowed-list': null,
                'declaration-property-value-disallowed-list': null,
            },
        },
    ],
};
