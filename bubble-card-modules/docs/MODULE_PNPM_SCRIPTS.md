# Module PNPM Scripts

This document describes scripts defined in a module `package.json`.

Reference module: `modules/adaptive-loading/package.json`.

## Run Context

Always run module scripts from inside the module directory:

```bash
cd modules/adaptive-loading
```

## Available Scripts

### `pnpm prebuild`

Command:

```bash
mkdir -p ./dist
```

Purpose:

- Ensures the `dist/` folder exists before writing build artifacts.

### `pnpm build:clean`

Command:

```bash
rm -r ./dist
```

Purpose:

- Removes previous build output.

Notes:

- Fails if `dist/` does not exist on some systems.

### `pnpm build:js`

Command:

```bash
pnpm prebuild && vite build
```

Purpose:

- Builds `src/code.ts` into `dist/code.js` using Vite.

### `pnpm build:css`

Command:

```bash
pnpm prebuild && sass src/style.scss dist/style.css --no-source-map --style=compressed
```

Purpose:

- Compiles module SCSS into compressed `dist/style.css`.

### `pnpm build:yaml`

Command:

```bash
pnpm prebuild && cp ./src/module.yaml ./dist/module.yaml
```

Purpose:

- Copies module metadata template into `dist/module.yaml`.

### `pnpm build:module`

Command:

```bash
pnpm prebuild && node ../../scripts/bundle.js
```

Purpose:

- Bundles `dist/code.js`, `dist/style.css`, and `dist/module.yaml`.
- Writes final compiled module YAML into `output/<module_name>.yaml`.

### `pnpm build`

Command:

```bash
pnpm build:clean && pnpm prebuild && pnpm build:js && pnpm build:css && pnpm build:yaml && pnpm build:module
```

Purpose:

- Runs the full clean-to-bundle pipeline.

## Typical Workflow

```bash
cd modules/adaptive-loading
pnpm install
pnpm build
```

After build:

- Intermediate files are in `dist/`.
- Final module YAML is in `output/`.
