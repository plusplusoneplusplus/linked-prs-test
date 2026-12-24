import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Notes } from '../src/notes.js';

test('keeps notes in the order they were added', () => {
    const notes = new Notes();
    notes.add('one');
    notes.add(' two ');
    assert.deepEqual(notes.list(), [{ id: 1, text: 'one' }, { id: 2, text: 'two' }]);
});

test('refuses an empty note', () => {
    assert.throws(() => new Notes().add(' '), /needs text/);
});
