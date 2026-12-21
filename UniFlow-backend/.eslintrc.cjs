const fs = require('node:fs');
const path = require('node:path');

const jsconfig = JSON.parse(fs.readFileSync(path.join(__dirname, 'jsconfig.json'), 'utf8'));

const aliases = Object.entries(jsconfig.compilerOptions.paths).map(([alias, targets]) => [
  alias.replace(/\/\*$/, ''),
  path.resolve(__dirname, targets[0].replace(/\*$/, '')),
]);

module.exports = {
  rules: {
    'import/extensions': ['error', 'always'],
    'import/no-extraneous-dependencies': [
      'error',
      {
        packageDir: __dirname,
      },
    ],
    'import/prefer-default-export': 'off',
    'jsdoc/no-undefined-types': [
      'warn',
      {
        definedTypes: [
          'RepositoryOptions',
          'ControllerRequest',
          'Details',
          'CommonIdentificationDeviceGateway',
          'Stream',
        ],
      },
    ],
    'jsdoc/require-jsdoc': 'off',
    'jsdoc/require-param-description': 'off',
    'jsdoc/require-param': 'off',
    'jsdoc/require-param-type': 'off',
    'jsdoc/require-returns': 'off',
    'lines-between-class-members': [
      'error',
      'always',
      {
        exceptAfterSingleLine: true,
      },
    ],
    'max-classes-per-file': 'off',
    'no-await-in-loop': 'off',
    'no-console': 'off',
    'no-restricted-syntax': ['error', 'LabeledStatement', 'WithStatement'],
    'object-curly-newline': [
      'error',
      {
        ObjectExpression: {
          consistent: true,
          multiline: true,
          minProperties: 1,
        },
        ObjectPattern: {
          consistent: true,
          multiline: true,
        },
        ImportDeclaration: 'never',
        ExportDeclaration: {
          multiline: true,
          minProperties: 3,
        },
      },
    ],
    'object-property-newline': [
      'error',
      {
        allowAllPropertiesOnSameLine: false,
      },
    ],
    'no-use-before-define': [
      'error',
      {
        functions: false,
        classes: true,
        variables: true,
        allowNamedExports: false,
      },
    ],
    'linebreak-style': 'off',
  },
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
  },
  env: {
    node: true,
    es2022: true,
  },
  plugins: ['import', 'jsdoc'],
  settings: {
    'import/resolver': {
      node: {
        moduleDirectory: ['node_modules'],
      },
      alias: {
        map: aliases,
        extensions: ['.js', '.cjs', '.json'],
      },
    },
  },
  extends: ['airbnb-base', 'plugin:jsdoc/recommended'],
};
