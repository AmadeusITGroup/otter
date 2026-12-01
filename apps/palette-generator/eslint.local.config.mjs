import {
  dirname,
} from 'node:path';
import {
  fileURLToPath,
} from 'node:url';
import {
  flatConfigs,
} from '@figma/eslint-plugin-figma-plugins';
import globals from 'globals';

const __filename = fileURLToPath(import.meta.url);
// __dirname is not defined in ES module scope
const __dirname = dirname(__filename);

export default [
  {
    name: '@o3r/palette-generator/projects',
    languageOptions: {
      sourceType: 'module',
      parserOptions: {
        tsconfigRootDir: __dirname,
        projectService: true
      },
      globals: {
        figma: 'readonly',
        __html__: 'readonly'
      }
    }
  },
  {
    ...flatConfigs.recommended,
    files: ['src/plugin/**/*.ts']
  },
  {
    name: '@o3r/palette-generator/webpack',
    files: ['webpack.config.js'],
    languageOptions: {
      globals: {
        ...globals.node,
        NodeJS: true,
        globalThis: true
      }
    }
  }
];
