import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const E2E_DIR = path.resolve(__dirname, '..');
export const ROOT_DIR = path.resolve(E2E_DIR, '..');
export const DATAFORGED_DIR = path.join(ROOT_DIR, 'dataforged');
export const STARGAZER_DIR = path.join(ROOT_DIR, 'stargazer');
export const STARGAZER_SPA_DIR = path.join(STARGAZER_DIR, 'dist', 'spa');
export const FIXTURES_DIR = path.join(E2E_DIR, 'fixtures');
export const CHROME_PATH = process.env.E2E_CHROME_PATH || '/usr/bin/google-chrome';

/**
 * Asserts that a file or directory exists on disk, throwing a descriptive error with an optional hint.
 * @param {string} targetPath
 * @param {string} [hint]
 */
export function assertFileExists(targetPath, hint = '') {
  if (!fs.existsSync(targetPath)) {
    const suffix = hint ? ` (${hint})` : '';
    throw new Error(`Required path does not exist: ${targetPath}${suffix}`);
  }
  return targetPath;
}
