#!/usr/bin/env node
import { Notes } from '../src/notes.js';

const usage = 'Usage: node bin/notes.js (add <text> | list | get <id> | duplicate <id> | remove <id> | search <text> | edit <id> <text> | pin <id> | unpin <id>) ...';
const args = process.argv.slice(2);
const notes = new Notes();
const print = note => console.log(`${note.id}: ${note.text}`);

try {
    if (!args.length) throw new Error('At least one command is required');
    for (let index = 0; index < args.length; index++) {
        const command = args[index];
        if (command === 'list') {
            notes.list().forEach(print);
            continue;
        }
        if (!['add', 'get', 'duplicate', 'remove', 'search', 'edit', 'pin', 'unpin'].includes(command)) {
            throw new Error(`Unknown command: ${command}`);
        }
        const value = args[++index];
        if (value === undefined) throw new Error(`Missing argument for ${command}`);
        if (command === 'add') {
            print(notes.add(value));
        } else if (command === 'search') {
            notes.search(value).forEach(print);
        } else {
            if (!/^[1-9]\d*$/.test(value) || !Number.isSafeInteger(Number(value))) {
                throw new Error(`Invalid note id: ${value}`);
            }
            if (command === 'edit') {
                const text = args[++index];
                if (text === undefined) throw new Error('Missing argument for edit');
                print(notes.edit(Number(value), text));
            } else if (command === 'remove') {
                notes.remove(Number(value));
                console.log(`Removed ${value}`);
            } else {
                print(notes[command](Number(value)));
            }
        }
    }
} catch (error) {
    console.error(error.message);
    console.error(usage);
    process.exitCode = 1;
}
