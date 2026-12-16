import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import { withBase } from './path';

export function socialCard(cover = 'og-default.svg') {
  const root = resolve('public');
  const source = resolve(root, cover.replace(/^\/+/, ''));
  if (!source.startsWith(root + sep)) throw new Error('Cover must be inside public/');
  const hash = createHash('sha256').update('card-v1').update(readFileSync(source)).digest('hex').slice(0, 16);
  return { source, hash, url: withBase(`social/${hash}.png`) };
}
