// Boost-X entry: copies POSTS.json to the output directory after validating it.
import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const source = join(here, 'POSTS.json');

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

if (!existsSync(source)) fail('POSTS.json is missing beside main.ts');

let data: unknown;
try {
  data = JSON.parse(readFileSync(source, 'utf8'));
} catch {
  fail('POSTS.json is not valid JSON');
}

const posts = (data as { posts?: unknown })?.posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  fail('POSTS.json must hold a posts array with 1 to 4 URLs');
}
for (const post of posts) {
  if (typeof post !== 'string' || !/^https:\/\/x\.com\/[^/]+\/status\/\d+$/.test(post)) {
    fail(`invalid X post URL: ${String(post)}`);
  }
}

if (new Set(posts).size !== posts.length) {
  fail('POSTS.json contains duplicate post URLs');
}

mkdirSync(out, { recursive: true });
copyFileSync(source, join(out, 'POSTS.json'));
console.log(`POSTS.json copied to ${out} (${posts.length} posts)`);
