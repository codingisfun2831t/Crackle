import { build } from 'esbuild';
import { generateBanner } from './userscriptBanner.js';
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

  // userscript build
  await build({
    entryPoints: ['src/index.ts'],
    bundle: true,
    minify: true,
    format: 'iife',
    outfile: 'dist/crackle.user.js',
    banner: {
      js: generateBanner() + `(function(){function __crackle(){`,
    },
    footer: {
      js: `}
const el=document.createElement("script");
el.textContent="("+__crackle.toString()+")();//# sourceURL=crackle-injected.js";
(document.head||document.documentElement).appendChild(el);
el.remove();
})();`
    }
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
