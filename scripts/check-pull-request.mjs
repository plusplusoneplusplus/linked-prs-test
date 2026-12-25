// Every pull request has a file named after its number that says what it changes.
import { existsSync, readFileSync } from 'node:fs';

const number = process.env.PULL_REQUEST;
if (!/^\d+$/.test(number ?? '')) {
    console.error('PULL_REQUEST has to be the number of the pull request');
    process.exit(1);
}
const file = `pull-requests/${number}.md`;
const path = new URL(`../${file}`, import.meta.url);
if (!existsSync(path) || !readFileSync(path, 'utf8').trim()) {
    console.error(`${file} is missing: say there in a line what this pull request changes`);
    process.exit(1);
}
