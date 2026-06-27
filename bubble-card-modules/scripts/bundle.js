/**
 * Bundle JavaScript, CSS and YAML into a single BubbleCard module file.
 *
 * Expected input layout in the current working directory:
 *   dist/module.yaml
 *   dist/style.css
 *   dist/code.js
 *
 * Output:
 *   output/<module_name>.yaml
 */

import fs from 'node:fs/promises';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist');
const outputDir = path.resolve(process.cwd(), 'dist/output');
const moduleYamlPath = path.join(distDir, 'module.yaml');
const cssPath = path.join(distDir, 'style.css');
const jsPath = path.join(distDir, 'code.js');

const TEMPLATE_RUNTIME_WRAPPER_OPEN = '    ${(function () {';
const TEMPLATE_RUNTIME_CONTEXT_LINE = '      const __bubbleRuntimeContext = this;';
const TEMPLATE_RUNTIME_WRAPPER_CLOSE = '    }).call(this)}';

function normalizeLineEndings(value) {
	return value.replaceAll('\r\n', '\n');
}

function indentBlock(text, spaces) {
	const indent = ' '.repeat(spaces);

	return normalizeLineEndings(text)
		.trimEnd()
		.split('\n')
		.map(line => (line.length > 0 ? `${indent}${line}` : line))
		.join('\n');
}

function getModuleName(moduleYaml) {
	const firstLine = normalizeLineEndings(moduleYaml)
		.split('\n')
		.find(line => line.trim().length > 0);

	if (!firstLine) {
		throw new Error('dist/module.yaml is empty');
	}

	const match = firstLine.match(/^([A-Za-z0-9_-]+):\s*$/);
	if (!match) {
		throw new Error(`Unable to determine the module key from: ${firstLine}`);
	}

	return match[1];
}

function isTopLevelCodeField(line) {
	return /^ {2}code:(?:\s.+)?$/u.test(line);
}

function isBlockScalarCodeField(line) {
	return /^ {2}code:\s*\|[-+]?$/u.test(line);
}

function isTopLevelField(line) {
	return /^ {2}\S/u.test(line);
}

function isIndentedContinuation(line) {
	return /^ {4,}/u.test(line);
}

function findNextTopLevelFieldIndex(lines, startIndex) {
	for (let index = startIndex; index < lines.length; index += 1) {
		const line = lines[index];

		if (line.trim().length === 0) {
			continue;
		}

		if (isTopLevelField(line) || !isIndentedContinuation(line)) {
			return index;
		}
	}

	return lines.length;
}

function stripExistingCodeBlock(yamlText) {
	const lines = normalizeLineEndings(yamlText).trimEnd().split('\n');
	const codeIndex = lines.findIndex(isTopLevelCodeField);

	if (codeIndex === -1) {
		throw new Error('Could not find a top-level code block in dist/module.yaml');
	}

	const endIndex = isBlockScalarCodeField(lines[codeIndex])
		? (() => {
			for (let index = codeIndex + 1; index < lines.length; index += 1) {
				const line = lines[index];

				if (line.trim().length === 0) {
					continue;
				}

				if (isTopLevelField(line)) {
					return index;
				}
			}

			return lines.length;
		})()
		: findNextTopLevelFieldIndex(lines, codeIndex + 1);

	return {
		before: lines.slice(0, codeIndex),
		after: lines.slice(endIndex),
	};
}

function buildCodeBlock(cssContent, jsContent) {
	const css = normalizeLineEndings(cssContent).trimEnd();
	const js = normalizeLineEndings(jsContent)
		.replace(/\n?\/\/#[#@] sourceMappingURL=.*$/u, '')
		.trimEnd();

	const codeLines = ['  code: |-'];

	if (css) {
		codeLines.push(indentBlock(css, 4));
	}

	if (css && js) {
		codeLines.push('');
	}

	if (js) {
		codeLines.push(
			TEMPLATE_RUNTIME_WRAPPER_OPEN,
			TEMPLATE_RUNTIME_CONTEXT_LINE,
			indentBlock(js, 6),
			TEMPLATE_RUNTIME_WRAPPER_CLOSE,
		);
	}

	return codeLines.join('\n');
}

async function main() {
	const [moduleYaml, cssContent, jsContent] = await Promise.all([
		fs.readFile(moduleYamlPath, 'utf8'),
		fs.readFile(cssPath, 'utf8'),
		fs.readFile(jsPath, 'utf8'),
	]);

	const moduleName = getModuleName(moduleYaml);
	const { before, after } = stripExistingCodeBlock(moduleYaml);
	const codeBlock = buildCodeBlock(cssContent, jsContent);
	const output = [...before, codeBlock, ...after].join('\n').trimEnd() + '\n';

	await fs.mkdir(outputDir, { recursive: true });
	await fs.writeFile(path.join(outputDir, `${moduleName}.yaml`), output, 'utf8');
	console.log(`Wrote output/${moduleName}.yaml`);
}

try {
	await main();
} catch (error) {
	console.error(error instanceof Error ? error.message : error);
	process.exitCode = 1;
}

