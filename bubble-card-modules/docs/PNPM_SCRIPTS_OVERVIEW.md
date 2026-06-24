# PNPM Scripts Overview

This project currently exposes PNPM scripts in two places:

- Workspace root `package.json`
- Each module folder `package.json` (for example: `modules/adaptive-loading/package.json`)

Use this guide to choose the right script level.

## 1) Root Script (Workspace Level)

Run from the workspace root (`bubble-card-modules/`):

```bash
pnpm create:module <module-name> [display-name] [creator]
```

Purpose:

- Creates a starter module folder in `modules/<module-name>`.
- Generates starter files (`package.json`, `tsconfig.json`, `vite.config.ts`, `src/` files, styles).

Examples:

```bash
pnpm create:module my-module
pnpm create:module ring-meter "Ring Meter" "Franco"
```

Notes:

- `<module-name>` is required.
- `display-name` and `creator` are optional.
- If the target module directory already exists, generation fails to avoid overwriting.

## 2) Module Scripts (Module Level)

Run from a specific module folder (example: `modules/adaptive-loading/`):

```bash
cd modules/adaptive-loading
pnpm <script>
```

See detailed module script behavior in `MODULE_PNPM_SCRIPTS.md`.
