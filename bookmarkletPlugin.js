/* 
* The following code is licensed under the GNU General Public License 3.0.
* A copy of such license may be found here: https://www.gnu.org/licenses/gpl-3.0.txt
* The reason of such licensing is because:
*   1. The code was adapted from https://codeberg.org/reesericci/esbuild-plugin-bookmarklet
*   2. Build tools generally do not apply copyleft. Look it up on Google.
*/ 

import { writeFile } from "node:fs/promises";

const bookmarkletPlugin = {
  name: "bookmarklet",
  setup(build) {
    const options = build.initialOptions;
    if (options.write == true) {
      throw new Error(
        "`write` must be set to false for this plugin to work correctly.",
      );
    }

    if (options.format != "iife") {
      throw new Error(
        "`format` must be set to iife for this plugin to work correctly.",
      );
    }

    if (options.minify != true) {
      throw new Error(
        "`minify` must be set to true for your bookmarklet to work as expected.",
      );
    }

    build.onEnd(async (result) => {
      if (result.outputFiles == null) {
        throw new Error(
          "Unable to access outputFiles. This is likely due to `write` being set to true.",
        );
      }
      const encoder = new TextEncoder();
      const jsFiles = result.outputFiles.filter((f) => f.path.match(/\.js$/));
      await Promise.all(
        jsFiles.map(async (file) => {
          const bookmarklet = `javascript:void ${file.text}`;

          const modified = encodeURI(bookmarklet);

          await writeFile(file.path, modified, "utf8");
        }),
      );
    });
  },
};

export default bookmarkletPlugin;
