#!/usr/bin/env node

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '..');
const modulesDir = path.join(repoRoot, 'modules');

function toKebabCase(value) {
	return value
		.trim()
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.replace(/-{2,}/g, '-');
}

function toSnakeCase(value) {
	return value
		.trim()
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '_')
		.replace(/^_+|_+$/g, '')
		.replace(/_{2,}/g, '_');
}

function toTitleCase(value) {
	return value
		.trim()
		.split(/[^A-Za-z0-9]+/)
		.filter(Boolean)
		.map(word => `${word[0]?.toUpperCase() ?? ''}${word.slice(1).toLowerCase()}`)
		.join(' ');
}

function renderPackageJson(moduleDirName) {
	return JSON.stringify(
		{
			name: moduleDirName,
			version: '1.0.0',
			description: '',
			main: 'index.js',
			scripts: {
				prebuild: 'mkdir -p ./dist',
				'build:clean': 'test -d ./dist && rm -r ./dist || true',
				'build:js': 'pnpm prebuild && vite build',
				'build:css':
					'pnpm prebuild && sass src/style.scss dist/style.css --no-source-map --style=compressed',
				'build:yaml': 'pnpm prebuild && cp ./src/module.yaml ./dist/module.yaml',
				'build:module': 'pnpm prebuild && node ../../scripts/bundle.js',
				build:
					'pnpm build:clean && pnpm prebuild && pnpm build:js && pnpm build:css && pnpm build:yaml && pnpm build:module',
			},
			keywords: [],
			author: '',
			license: 'ISC',
			devEngines: {
				packageManager: {
					name: 'pnpm',
					version: '^11.5.2',
					onFail: 'download',
				},
			},
			dependencies: {
				typescript: '^6.0.3',
				vite: '^8.0.16',
			},
			devDependencies: {
				'@types/node': '^26.0.0',
				prettier: '^3.8.4',
				terser: '^5.48.0',
			},
			type: 'module',
		},
		null,
		2,
	) + '\n';
}

function renderTsConfig() {
	return `{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "rootDir": "./src",
    "outDir": "./dist",
    "types": ["node"]
  },
  "include": ["src/**/*", "old"]
}\n`;
}

function renderViteConfig(moduleDirName) {
	return `import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  build: {
    lib: {
      entry: resolve(__dirname, 'src/code.ts'),
      name: '${moduleDirName}',
      fileName: () => 'code.js',
      formats: ['es'],
    },
    minify: 'terser',
    sourcemap: false,
    outDir: 'dist',
  },
});
`;
}

function renderModuleYaml(moduleKey, displayName, creator) {
	return `${moduleKey}:
  name: "${displayName}"
  version: "v1.0.0"
  creator: "${creator}"
  link: ""
  supported:
    - button
  description: |-
    Starter module generated from the adaptive-loading structure.
    Replace this text with your module description.
  code: ""
  editor: []
`;
}

function renderCodeTs(moduleKey) {
	return `interface ModuleConfig extends Record<string, unknown> {}

interface ModuleRuntimeContext {
	config?: {
		${moduleKey}: Partial<ModuleConfig>;
	};
}

declare const card: HTMLElement | null | undefined;
declare const __bubbleRuntimeContext: ModuleRuntimeContext | undefined;
const DEBUG_MODE = true;
const LOG_NAME = 'Bubble Card Module: ${moduleKey} - ';

const debug = (msg: string, ...args: unknown[]) =>
	DEBUG_MODE ? console.log(LOG_NAME, msg, ...args) : null;

function main() {
	const runtime = __bubbleRuntimeContext ?? {};

  if (!card) {
		debug('Card object not found, skipping...');
    return;
  }

	const moduleConfig = (runtime.config?.${moduleKey} ?? {}) as ModuleConfig;
  const settingsKey = JSON.stringify(moduleConfig);

  if (card.dataset.${moduleKey}Settings === settingsKey) {
		debug('Already loaded, skipping...');
    return;
  }

  card.dataset.${moduleKey}Settings = settingsKey;
	debug('State: Loaded', moduleConfig);

  // Add your module logic here.
}

main();
`;
}

function renderStyleScss() {
	return `@use 'styles/main.scss';
// Do not modifiy this file
// Add your styles under styles/main.scss

// To separate styles in different files, include a @use 'yourcssfilename';
// at the top of your main.scss
`;
}

function renderMainScss(moduleDirName) {
	return `.${moduleDirName} {
  /* Add module styles here. */
}
`;
}

function renderPrettierConfig() {
	return JSON.stringify(
		{
			semi: true,
			trailingComma: 'all',
			singleQuote: true,
			printWidth: 120,
			tabWidth: 2,
			useTabs: false,
			bracketSpacing: true,
			arrowParens: 'always',
			overrides: [
				{
					files: ['*.yaml', '*.yml'],
					options: {
						parser: 'yaml',
						tabWidth: 2,
						singleQuote: false,
						proseWrap: 'preserve',
					},
				},
			],
		},
		null,
		2,
	) + '\n';
}

function usage() {
	console.log('Usage: node scripts/create-starter-module.js <module-name> [display-name] [creator]');
}

async function ensureDirectoryDoesNotExist(targetDir) {
	try {
		await fs.access(targetDir);
		throw new Error(`Module directory already exists: ${targetDir}`);
	} catch (error) {
		if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
			return;
		}

		throw error;
	}
}

async function main() {
	const [, , rawModuleName, rawDisplayName, rawCreator] = process.argv;

	if (!rawModuleName || rawModuleName === '--help' || rawModuleName === '-h') {
		usage();
		process.exitCode = rawModuleName ? 0 : 1;
		return;
	}

	const moduleDirName = toKebabCase(rawModuleName);
	const moduleKey = toSnakeCase(rawModuleName);
	const displayName = rawDisplayName?.trim() || toTitleCase(rawModuleName);
	const creator = rawCreator?.trim() || 'Your Name';

	if (!moduleDirName || !moduleKey) {
		throw new Error('Module name must include letters or numbers.');
	}

	const targetDir = path.join(modulesDir, moduleDirName);
	const srcDir = path.join(targetDir, 'src');
	const stylesDir = path.join(srcDir, 'styles');

	await ensureDirectoryDoesNotExist(targetDir);
	await fs.mkdir(stylesDir, { recursive: true });

	await Promise.all([
		fs.writeFile(path.join(targetDir, 'package.json'), renderPackageJson(moduleDirName), 'utf8'),
		fs.writeFile(path.join(targetDir, 'tsconfig.json'), renderTsConfig(), 'utf8'),
		fs.writeFile(path.join(targetDir, 'vite.config.ts'), renderViteConfig(moduleDirName), 'utf8'),
		fs.writeFile(path.join(targetDir, '.prettierrc.json'), renderPrettierConfig(), 'utf8'),
		fs.writeFile(path.join(srcDir, 'module.yaml'), renderModuleYaml(moduleKey, displayName, creator), 'utf8'),
		fs.writeFile(path.join(srcDir, 'code.ts'), renderCodeTs(moduleKey), 'utf8'),
		fs.writeFile(path.join(srcDir, 'style.scss'), renderStyleScss(), 'utf8'),
		fs.writeFile(path.join(stylesDir, 'main.scss'), renderMainScss(moduleDirName), 'utf8'),
	]);

	console.log(`Created starter module at modules/${moduleDirName}`);
	console.log('Next steps:');
	console.log(`  1. cd modules/${moduleDirName}`);
	console.log('  2. pnpm install');
	console.log('  3. pnpm build');
}

try {
	await main();
} catch (error) {
	console.error(error instanceof Error ? error.message : error);
	process.exitCode = 1;
}
