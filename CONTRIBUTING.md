# Contributing to tajweed-analyzer

Thanks for your interest in contributing! Please read the guidelines below so we can keep a healthy and productive collaboration.

## Development Setup

1. Fork and clone the repository.
2. Navigate to `packages/tajweed` and install dependencies:
   ```bash
   npm install
   ```
3. Build in watch mode:
   ```bash
   npm run dev
   ```

## Pull Requests

- Create a descriptive branch name, e.g., `feat/madd-muttasil` or `fix/idgham-ghunnah-edge`.
- Write clear commit messages.
- Add tests for new behaviors (vitest/jest).
- Update documentation (README) when needed.

## Coding Guidelines

- TypeScript strict mode.
- Prefer small, composable functions with unit tests.
- Include references for Tajweed rules where applicable.

## Issue Reports

- Provide a minimal example of the input and expected output.
- Include screenshots for rendering concerns.
- Mention environment (Node version, OS) and any relevant configuration.

## Roadmap Ideas

- Additional madd rules (wajib, jaiz, aridh lissukun, etc.)
- Waqf (pause) symbols and stopping rules
- Tafkhim/tarqiq handling
- Normalization of Unicode variants
- Performance optimizations for long texts
