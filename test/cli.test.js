import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

const cli = fileURLToPath(new URL('../bin/notes.js', import.meta.url));
const run = (...args) => spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8' });

test('runs a complete sequence with shared state and never reuses IDs', () => {
    const result = run('add', ' Buy milk ', 'add', 'Call Sam', 'list',
        'search', 'MILK', 'remove', '1', 'add', 'Buy tea', 'list', 'search', 'milk');
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stderr, '');
    assert.equal(result.stdout, [
        '1: Buy milk', '2: Call Sam', '1: Buy milk', '2: Call Sam',
        '1: Buy milk', 'Removed 1', '3: Buy tea', '2: Call Sam', '3: Buy tea', '',
    ].join('\n'));
});

test('starts each run empty and allows empty search queries', () => {
    assert.equal(run('add', 'one').status, 0);
    const result = run('list', 'search', '', 'add', 'two', 'search', '');
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout, '1: two\n1: two\n');
});

for (const [args, message] of [
    [[], 'At least one command is required'],
    [['oops'], 'Unknown command: oops'],
    [['add'], 'Missing argument for add'],
    [['search'], 'Missing argument for search'],
    [['remove'], 'Missing argument for remove'],
    [['add', ' '], 'A note needs text'],
    [['remove', '1'], 'Unknown note id: 1'],
    [['add', 'one', 'remove', '1', 'remove', '1'], 'Unknown note id: 1'],
    ...['0', '-1', '1.5', '1abc', '1e0', '', '9007199254740992'].map(id => [
        ['remove', id], `Invalid note id: ${id}`,
    ]),
]) {
    test(`rejects ${JSON.stringify(args)}`, () => {
        const result = run(...args);
        assert.equal(result.status, 1);
        assert.ok(result.stderr.startsWith(`${message}\nUsage:`), result.stderr);
    });
}

test('stops at the first error', () => {
    const result = run('add', 'one', 'oops', 'add', 'two');
    assert.equal(result.status, 1);
    assert.equal(result.stdout, '1: one\n');
    assert.match(result.stderr, /Unknown command: oops/);
});

test('edits, pins and unpins notes within a command sequence', () => {
    const result = run('add', 'one', 'add', 'two', 'pin', '2', 'pin', '2',
        'edit', '2', ' Updated two ', 'list', 'search', 'UPDATED',
        'unpin', '2', 'unpin', '2', 'list');
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stderr, '');
    assert.equal(result.stdout, [
        '1: one', '2: two', '2: two', '2: two', '2: Updated two',
        '2: Updated two', '1: one', '2: Updated two',
        '2: Updated two', '2: Updated two', '1: one', '2: Updated two', '',
    ].join('\n'));
});

test('edit consumes a command word as text', () => {
    const result = run('add', 'one', 'edit', '1', 'list', 'list');
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout, '1: one\n1: list\n1: list\n');
});

for (const command of ['get', 'duplicate', 'edit', 'pin', 'unpin']) {
    for (const [args, message] of [
        [[command], `Missing argument for ${command}`],
        [['add', 'one', command, '99', 'text'], 'Unknown note id: 99'],
        [['add', 'one', 'remove', '1', command, '1', 'text'], 'Unknown note id: 1'],
        ...['0', '-1', '1.5', '1abc', '1e0', '', '9007199254740992'].map(id => [
            [command, id, 'text'], `Invalid note id: ${id}`,
        ]),
        ...(command === 'edit' ? [
            [['add', 'one', 'edit', '1'], 'Missing argument for edit'],
            [['add', 'one', 'edit', '1', ' '], 'A note needs text'],
        ] : []),
    ]) {
        test(`rejects ${JSON.stringify(args)}`, () => {
            const result = run(...args);
            assert.equal(result.status, 1);
            assert.ok(result.stderr.startsWith(`${message}\nUsage:`), result.stderr);
        });
    }
}

test('gets one note and duplicates it with a fresh ID in shared state', () => {
    const result = run('add', 'one', 'add', 'two', 'remove', '2', 'get', '1',
        'duplicate', '1', 'edit', '3', 'copy', 'get', '1', 'get', '3', 'list');
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stderr, '');
    assert.equal(result.stdout, [
        '1: one', '2: two', 'Removed 2', '1: one', '3: one', '3: copy',
        '1: one', '3: copy', '1: one', '3: copy', '',
    ].join('\n'));
});
