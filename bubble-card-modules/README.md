# Bubble Card Modules

Starter workspace for building and bundling Bubble Card modules.

## Requirements

- Node.js (current LTS recommended)
- PNPM

## Workspace Scripts

From the workspace root:

```bash
pnpm create:module <module-name> [display-name] [creator]
```

This scaffolds a new module in `modules/<module-name>`.

## Typical Module Workflow

1. Create a module:

```bash
pnpm create:module my-module "My Module" "Your Name"
```

2. Enter the module directory and install dependencies:

```bash
cd modules/my-module
pnpm install
```

3. Build the module:

```bash
pnpm build
```

Build artifacts:

- Intermediate files: `dist/`
- Final bundled YAML: `output/<module_key>.yaml`

## Project Structure

- `modules/` Module packages
- `scripts/` Shared tooling (bundler and module generator)
- `docs/` Project documentation
- `tsconfig.base.json` Shared TypeScript config

## Documentation

- [PNPM Scripts Overview](docs/PNPM_SCRIPTS_OVERVIEW.md)
- [Root PNPM Scripts](docs/ROOT_PNPM_SCRIPTS.md)
- [Module PNPM Scripts](docs/MODULE_PNPM_SCRIPTS.md)
- [BubbleCard Module Reference](docs/BUBBLECARD_MODULE_REFERENCE.md)

## Troubleshooting

### Bundle Error: "Could not find a top-level code block in dist/module.yaml"

**Problem:**

The `bundle.js` script cannot locate or replace the `code:` field in your module YAML.

**Solution:**

Ensure `src/module.yaml` includes a top-level `code:` field. Examples:

- Block scalar: `code: |`
- Empty placeholder: `code: ""`
- Any scalar value: `code: |-`

All forms are supported. The bundler will replace the value with compiled CSS and JavaScript.

### Build Fails: "sass: command not found"

**Problem:**

Sass compiler is not installed globally or via the module's dependencies.

**Solution:**

Run `pnpm install` from inside the module directory to install dev dependencies, including Sass:

```bash
cd modules/my-module
pnpm install
pnpm build
```

### Build Generates Empty `dist/code.js`

**Problem:**

TypeScript compilation succeeded but the output is empty or minimal.

**Solution:**

1. Check that `src/code.ts` has actual code. The starter template includes a minimal example.
2. Ensure `vite.config.ts` points to the correct entry: `src/code.ts`.
3. Review TypeScript errors by running: `pnpm build:js`.

### Module Does Not Load in Home Assistant

**Problem:**

The bundled module YAML looks correct but fails to load.

**Solution:**

1. Check the YAML syntax in `output/<module_key>.yaml` is valid (use a YAML linter).
2. Verify the `code:` block has proper indentation (2 spaces for the field, 4+ for content).
3. Ensure CSS selectors target valid Bubble Card elements.
4. Open Home Assistant console for runtime errors.

### Accidental Module Directory Overwrite

**Problem:**

Running `pnpm create:module` with an existing name fails.

**Solution:**

The generator prevents overwrites. Either:

- Choose a new module name.
- Delete the existing `modules/<name>` directory and regenerate.
- Manually update the existing module's files.

### TypeScript Compilation Errors

**Problem:**

Build fails with strict type errors.

**Solution:**

The project uses strict TypeScript mode (`strict: true`). Common fixes:

- Add type annotations to variables: `const x: number = 1;`
- Handle nullable values: `card?.classList.add(...)`
- Use `globalThis` instead of `window` for better Node/DOM compatibility.
- Check [MODULE_PNPM_SCRIPTS.md](docs/MODULE_PNPM_SCRIPTS.md) for examples.
