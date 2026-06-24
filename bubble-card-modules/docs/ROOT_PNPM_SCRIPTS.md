# Root PNPM Scripts

This document covers scripts in the workspace root `package.json`.

## Run Context

Run from:

```bash
cd bubble-card-modules
```

## Available Scripts

### `pnpm create:module`

Command:

```bash
node ./scripts/create-starter-module.js
```

Purpose:

- Scaffolds a new starter module under `modules/`.

Usage:

```bash
pnpm create:module <module-name> [display-name] [creator]
```

Examples:

```bash
pnpm create:module test
pnpm create:module status-ring "Status Ring" "Franco"
```

Generated module includes:

- `package.json`
- `tsconfig.json`
- `vite.config.ts`
- `src/module.yaml`
- `src/code.ts`
- `src/style.scss`
- `src/styles/main.scss`
