// Every public method of Notes has a line in the changelog.
import { readFileSync } from 'node:fs';
import { Notes } from '../src/notes.js';

const changelog = readFileSync(new URL('../CHANGELOG.md', import.meta.url), 'utf8');
const methods = Object.getOwnPropertyNames(Notes.prototype).filter(name => name !== 'constructor');
const missing = methods.filter(name => !changelog.includes(`- \`${name}\`: `));
if (missing.length) {
    console.error(`CHANGELOG.md has no line for: ${missing.join(', ')}`);
    process.exit(1);
}
