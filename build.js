import { build } from 'esbuild';
import bookmarkletPlugin from './bookmarkletPlugin.js';

async function buildCrackle() {
  //  lib build for all
  // we might need to figure this out for forks but ehh
  await build({
    entryPoints: ['src/crackle.ts'],
    bundle: true,
    minify: true,
    format: 'esm', 
    outfile: 'dist/crackle.js',
  });

  // ext build
  await build({
    entryPoints: ['src/index.ts'],
    bundle: true,
    minify: true,
    format: 'iife',
    outfile: 'dist/index.js',
  });

  // bookmarklet build
  await build({
    entryPoints: ['src/index.ts'],
    bundle: true,
    minify: true,
    write: false,
    format: 'iife',
    outfile: 'dist/bookmarklet.js',
    plugins: [bookmarkletPlugin]
  });

  console.log("Crackle compiled!");
}

buildCrackle().catch(() => process.exit(1));
