#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');

function printUsageAndExit() {
  console.error(
    'Usage: node merge-anki-export.js --src <dir> --mp3-dest <dir> [--out <file>]\n\n' +
    '  --src        directory with anki_*.txt and bkrs_*.mp3 files exported by the bookmarklet\n' +
    '  --mp3-dest   directory to move all .mp3 files into (created if missing)\n' +
    '  --out        path to the merged TSV file (default: <src>/anki_import.txt)'
  );
  process.exit(1);
}

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--src') args.src = argv[++i];
    else if (a === '--mp3-dest') args.mp3Dest = argv[++i];
    else if (a === '--out') args.out = argv[++i];
    else printUsageAndExit();
  }
  if (!args.src || !args.mp3Dest) printUsageAndExit();
  return args;
}

function moveFile(src, dest) {
  try {
    fs.renameSync(src, dest);
  } catch (err) {
    if (err.code === 'EXDEV') {
      fs.copyFileSync(src, dest);
      fs.unlinkSync(src);
    } else {
      throw err;
    }
  }
}

function main() {
  const { src, mp3Dest, out } = parseArgs(process.argv.slice(2));
  const srcDir = path.resolve(src);
  const mp3DestDir = path.resolve(mp3Dest);
  const outFile = path.resolve(out || path.join(srcDir, 'anki_import.txt'));

  const entries = fs.readdirSync(srcDir);

  const txtFiles = entries
    .filter((f) => f.toLowerCase().endsWith('.txt'))
    .filter((f) => path.resolve(srcDir, f) !== outFile)
    .sort();

  let combined = '';
  for (const f of txtFiles) {
    let content = fs.readFileSync(path.join(srcDir, f), 'utf8');
    if (content.length && !content.endsWith('\n')) content += '\n';
    combined += content;
  }
  fs.writeFileSync(outFile, combined, 'utf8');
  console.log(`Merged ${txtFiles.length} .txt file(s) into ${outFile}`);

  const mp3Files = entries.filter((f) => f.toLowerCase().endsWith('.mp3'));
  fs.mkdirSync(mp3DestDir, { recursive: true });
  for (const f of mp3Files) {
    moveFile(path.join(srcDir, f), path.join(mp3DestDir, f));
  }
  console.log(`Moved ${mp3Files.length} .mp3 file(s) into ${mp3DestDir}`);
}

main();