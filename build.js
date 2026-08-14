const esbuild = require('esbuild');

async function build() {
  //  lib build for all
  // we might need to figure this out for forks but ehh
  await esbuild.build({
    entryPoints: ['src/crackle.ts'],
    bundle: true,
    minify: true,
    format: 'esm', 
    outfile: 'dist/crackle.js',
  });

  // ext build
  await esbuild.build({
    entryPoints: ['src/index.ts'],
    bundle: true,
    minify: true,
    format: 'iife',
    outfile: 'dist/index.js',
  });

  console.log("Crackle compiled!");
}

build().catch(() => process.exit(1));
