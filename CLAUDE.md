# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Purpose

Tools for exporting Chinese character entries from bkrs.info (a Russian-Chinese dictionary site) into Anki flashcards. There is no build, lint, or test tooling in this repo — it consists of a bookmarklet and an Anki note type template.

## Structure

- `export-script.js` — source of a browser bookmarklet (see below), kept in readable/expanded form for editing. Not run directly with Node; it's meant to be minified to a single line and installed as a bookmarklet's `href`.
- `merge-anki-export.js` — a plain Node.js CLI (no dependencies) that batch-merges the per-character exports before import: concatenates all `.txt` files in a source directory into one TSV, and moves all `.mp3` files from it into a destination directory (e.g. Anki's `collection.media`). Run with `node merge-anki-export.js --src <dir> --mp3-dest <dir> [--out <file>]`.
- `anki-cards/simple/` — an Anki note type ("card") with three fields: `Иероглиф` (hanzi), `Аудио` (audio), `Содержимое` (definition content, HTML).
  - `front.html` — front template, shows only the hanzi.
  - `back.html` — back template, reveals pinyin/definition/audio.
  - `styles.css` — card CSS.

## Workflow this repo supports

1. On a bkrs.info dictionary article page, run the bookmarklet built from `export-script.js`.
2. It scrapes the character (`#ch`), pinyin (`.py`), and Russian definition (`.ru`) from `.margin_left`, and locates any pronunciation audio (`img.audioplay[data-path]`).
3. It downloads two files: a TSV (`anki_<char>.txt`) with columns `Иероглиф`, `Содержимое` (pinyin wrapped in `<span class="pinyin">` + definition HTML), `Аудио` (an Anki `[sound:...]` tag), and the audio file itself (`bkrs_<char>.mp3`) if present.
4. After repeating step 1 for several characters (all files accumulate in the browser's download folder), `merge-anki-export.js` combines the per-character `.txt` files into a single importable TSV and moves the `.mp3` files into Anki's media collection in one pass.
5. The merged TSV is imported into Anki using the `simple` note type, with media files already placed in Anki's media collection folder.

## Editing `export-script.js`

The committed file is the deployable artifact (a `javascript:(...)()` one-liner) but written across multiple statements for readability — it is not meant to be reformatted into a minified single line by hand; keep it readable when editing, since the whole point of the file is to be copy-pasted as a bookmarklet URL. When bkrs.info's DOM selectors change (`.margin_left`, `#ch`, `.py`, `.ru`, `img.audioplay`), this script needs updating to match.