// Parses a directory of Perl files and counts the error nodes the grammar
// leaves behind. The parse specs beside this file say the grammar reads the
// constructs someone thought to write down; this says what it does with code
// nobody wrote for it.
//
//   node test/corpus.ts path/to/perl/files
//
// No corpus ships with the package, because none of that code is ours to
// redistribute. Files are grouped by their parent directory, so putting one
// distribution in one subdirectory and another alongside it tells you which of
// the two is dragging the total down.

import { perlLanguage } from '../dist/index.js';
import { readdirSync, readFileSync, statSync } from 'fs';
import { basename, dirname, join } from 'path';

const root = process.argv[2];
if (!root) {
    console.error('usage: node test/corpus.ts <directory of Perl files>');
    process.exit(1);
}

// `.t` is a test script and `.pm` a module; both are Perl and both are worth
// counting, because a distribution is mostly them.
const extensions = ['.pl', '.pm', '.t', '.PL', '.psgi'];

function perlFiles(dir: string): string[] {
    return readdirSync(dir).flatMap((entry) => {
        const path = join(dir, entry);
        if (statSync(path).isDirectory()) return perlFiles(path);
        return extensions.some((e) => entry.endsWith(e)) ? [path] : [];
    });
}

interface Failure {
    file: string;
    errors: number;
    line: number;
    text: string;
}

const files = perlFiles(root);
const failures: Failure[] = [];
const groups = new Map<string, { files: number; clean: number }>();
let totalErrors = 0,
    totalBytes = 0,
    clean = 0;

const started = Date.now();

for (const file of files) {
    // A byte order mark is a fact about the file rather than about the code,
    // and an editor has dropped it long before a parser sees the text.
    const source = readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
    totalBytes += source.length;
    const tree = perlLanguage.parser.parse(source);
    let errors = 0,
        firstAt = -1;
    tree.iterate({
        enter(node) {
            if (node.type.isError) {
                errors++;
                if (firstAt < 0) firstAt = node.from;
            }
        }
    });
    totalErrors += errors;

    const key = basename(dirname(file));
    const group = groups.get(key) ?? { files: 0, clean: 0 };
    group.files++;
    groups.set(key, group);

    if (!errors) {
        clean++;
        group.clean++;
    } else {
        const lineStart = source.lastIndexOf('\n', firstAt) + 1;
        let lineEnd = source.indexOf('\n', firstAt);
        if (lineEnd < 0) lineEnd = source.length;
        failures.push({
            file,
            errors,
            line: source.slice(0, firstAt).split('\n').length,
            text: source.slice(lineStart, lineEnd).trim().slice(0, 100)
        });
    }
}

const elapsed = (Date.now() - started) / 1000;

// Fewest errors first: a file with one is a construct to go and read, a file
// with forty has usually gone wrong at the top and stayed wrong.
failures.sort((a, b) => a.errors - b.errors);
for (const f of failures.slice(0, Number(process.env.SHOW ?? 25))) {
    console.log(`${f.file}:${f.line.toString()}  (${f.errors.toString()} error${f.errors == 1 ? '' : 's'})`);
    console.log(`    ${f.text}`);
}

console.log();
for (const [name, g] of [...groups].sort((a, b) => b[1].files - a[1].files)) {
    const percent = ((g.clean / g.files) * 100).toFixed(2);
    console.log(
        `  ${name.padEnd(20)} ${String(g.clean).padStart(5)} / ${String(g.files).padEnd(5)} clean  ${percent}%`
    );
}

console.log();
console.log(`  ${String(files.length)} files, ${(totalBytes / 1024 / 1024).toFixed(2)} MiB in ${elapsed.toFixed(1)}s`);
console.log(
    `  ${String(clean)} clean (${((clean / files.length) * 100).toFixed(2)}%), ${String(totalErrors)} error nodes`
);
