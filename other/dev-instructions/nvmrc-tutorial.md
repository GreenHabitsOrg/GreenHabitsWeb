# Node Version Management (`.nvmrc`)

The GreenHabitsWeb repository now enforces a strict Node.js engine version (Node `24.15.0` and npm `11.12.1`) to prevent "works on my machine" bugs.

## Using `.nvmrc`

The `.nvmrc` file in the root directory tells version managers which Node engine to use.

### Mac / Linux (using nvm)
If you have `nvm` installed, simply run this in the repository root:
```bash
nvm install
nvm use
```
*Tip: You can configure your shell (bash/zsh) to automatically run `nvm use` whenever you `cd` into the directory.*

### Windows (using nvm-windows or fnm)
If you use `nvm-windows` or `fnm`:
```powershell
fnm use
```

## Why Node 24.15.0?

1. **Next.js Turbopack**: The newer Turbopack compilation engine in Next.js 16 requires modern Node APIs for maximum performance.
2. **Deterministic lockfiles**: NPM 11.x generates a different `package-lock.json` format than NPM 9 or 10. If developers use different npm versions, the lockfile will constantly thrash in pull requests.

If you attempt to run `npm install` with the wrong node version, the `engines` field in `package.json` may yield a warning. Always sync to the `.nvmrc` version before installing packages.
