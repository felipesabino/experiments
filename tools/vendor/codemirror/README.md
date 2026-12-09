# CodeMirror bundle

This folder builds one classic script that sets `window.CM`.
The site needs it to work from `file://`. ES modules do not.

The bundle goes to `site/simulation/lab/vendor/codemirror.js`.
The licences go to `site/simulation/lab/vendor/LICENSE-codemirror.txt`.

## Rebuild

```sh
cd tools/vendor/codemirror && npm install && npm run build
```

`npm run build` runs:
`esbuild entry.js --bundle --format=iife --minify --target=es2020 --outfile=../../../site/simulation/lab/vendor/codemirror.js`

## Change the exports

Edit `entry.js`. Then rebuild. Commit the new bundle.

## Versions

Versions are pinned in `package.json`. Do not use ranges.
