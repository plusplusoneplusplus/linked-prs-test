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

test('get returns the note with the requested ID', () => {
    const notes = new Notes();
    notes.add('one');
    const second = notes.add('two');
    assert.equal(notes.get(second.id), second);
});

test('get throws for unknown and removed IDs', () => {
    const notes = new Notes();
    assert.throws(() => notes.get(1), /Unknown note id: 1/);
    const note = notes.add('one');
    assert.throws(() => notes.get(99), /Unknown note id: 99/);
    notes.remove(note.id);
    assert.throws(() => notes.get(note.id), /Unknown note id: 1/);
});

test('duplicate adds an independent copy of the requested note', () => {
    const notes = new Notes();
    const source = notes.add('one');
    notes.add('two');
    const copy = notes.duplicate(source.id);
    assert.equal(copy.text, source.text);
    assert.notEqual(copy, source);
    assert.deepEqual(notes.list(), [source, { id: 2, text: 'two' }, copy]);
    notes.edit(copy.id, 'changed');
    assert.equal(source.text, 'one');
});

test('duplicate assigns a fresh ID from the shared sequence', () => {
    const notes = new Notes();
    const source = notes.add('one');
    const removed = notes.add('two');
    notes.remove(removed.id);
    const copy = notes.duplicate(source.id);
    assert.equal(copy.id, 3);
    assert.equal(notes.get(copy.id), copy);
    assert.equal(notes.add('three').id, 4);
});

test('duplicate rejects unknown and removed source IDs without changing notes', () => {
    const notes = new Notes();
    const source = notes.add('one');
    const removed = notes.add('two');
    notes.remove(removed.id);
    for (const id of [99, removed.id]) {
        assert.throws(() => notes.duplicate(id), { message: `Unknown note id: ${id}` });
        assert.deepEqual(notes.list(), [source]);
    }
    assert.equal(notes.add('three').id, 3);
});

test('search matches substrings regardless of case and preserves list order', () => {
    const notes = new Notes();
    const first = notes.add('Buy APPLES');
    notes.add('Buy bananas');
    const third = notes.add('Pineapple juice');
    assert.deepEqual(notes.search('aPpLe'), [first, third]);
});

test('search returns no matches when no note contains the query', () => {
    const notes = new Notes();
    assert.deepEqual(notes.search('apple'), []);
    notes.add('Buy bananas');
    assert.deepEqual(notes.search('apple'), []);
});

test('an empty search returns all notes in list order', () => {
    const notes = new Notes();
    assert.deepEqual(notes.search(''), []);
    const first = notes.add('one');
    const second = notes.add('two');
    assert.deepEqual(notes.search(''), [first, second]);
});

test('search excludes removed notes, including for an empty query', () => {
    const notes = new Notes();
    const first = notes.add('Apple pie');
    const removed = notes.add('Apple juice');
    const third = notes.add('Apple tart');
    notes.remove(removed.id);
    assert.deepEqual(notes.search('APPLE'), [first, third]);
    assert.deepEqual(notes.search(''), [first, third]);
    assert.deepEqual(notes.list(), [first, third]);
});

test('removes a note and preserves the remaining order and IDs', () => {
    const notes = new Notes();
    const first = notes.add('one');
    const second = notes.add('two');
    const third = notes.add('three');
    notes.remove(second.id);
    assert.deepEqual(notes.list(), [first, third]);
    assert.equal(notes.add('four').id, 4);
});

test('throws for unknown and already removed IDs without changing notes', () => {
    const notes = new Notes();
    assert.throws(() => notes.remove(1), /Unknown note id/);
    const first = notes.add('one');
    const second = notes.add('two');
    assert.throws(() => notes.remove(99), /Unknown note id/);
    assert.deepEqual(notes.list(), [first, second]);
    notes.remove(first.id);
    assert.throws(() => notes.remove(first.id), /Unknown note id/);
    assert.deepEqual(notes.list(), [second]);
});

test('never reuses the highest ID, even after all notes are removed', () => {
    const notes = new Notes();
    const first = notes.add('one');
    const second = notes.add('two');
    notes.remove(second.id);
    const third = notes.add('three');
    assert.equal(third.id, 3);
    notes.remove(first.id);
    notes.remove(third.id);
    assert.deepEqual(notes.list(), []);
    assert.equal(notes.add('four').id, 4);
});

test('edits and trims text while preserving IDs and note order', () => {
    const notes = new Notes();
    notes.add('one');
    const second = notes.add('two');
    notes.add('three');
    assert.equal(notes.edit(second.id, ' updated '), second);
    assert.deepEqual(notes.list(), [
        { id: 1, text: 'one' },
        { id: 2, text: 'updated' },
        { id: 3, text: 'three' },
    ]);
    assert.equal(notes.count(), 3);
    assert.equal(notes.add('four').id, 4);
});

test('editing an unknown or removed ID throws without changing notes', () => {
    const notes = new Notes();
    assert.throws(() => notes.edit(1, 'updated'), /Unknown note id: 1/);
    notes.add('one');
    const removed = notes.add('two');
    notes.remove(removed.id);
    assert.throws(() => notes.edit(99, 'updated'), /Unknown note id: 99/);
    assert.throws(() => notes.edit(removed.id, 'updated'), /Unknown note id: 2/);
    assert.deepEqual(notes.list(), [{ id: 1, text: 'one' }]);
});

test('editing with empty or whitespace text throws without changing the note', () => {
    const notes = new Notes();
    const note = notes.add('one');
    for (const text of ['', ' \t\n ']) {
        assert.throws(() => notes.edit(note.id, text), /needs text/);
        assert.deepEqual(notes.list(), [{ id: 1, text: 'one' }]);
    }
});

test('counts the notes', () => {
    const notes = new Notes();
    assert.equal(notes.count(), 0);
    notes.add('Buy milk');
    assert.equal(notes.count(), 1);
});

test('pinning is repeatable and lists pinned notes first in insertion order', () => {
    const notes = new Notes();
    const first = notes.add('one');
    const second = notes.add('two');
    const third = notes.add('three');
    const fourth = notes.add('four');
    assert.equal(notes.pin(fourth.id), fourth);
    notes.pin(second.id);
    notes.pin(second.id);
    assert.deepEqual(notes.list(), [second, fourth, first, third]);
    notes.edit(second.id, 'updated');
    assert.equal(notes.list()[0].text, 'updated');
    const listed = notes.list();
    listed.reverse();
    assert.deepEqual(notes.list(), [second, fourth, first, third]);
});

test('unpinning restores insertion order and is repeatable', () => {
    const notes = new Notes();
    const first = notes.add('one');
    const second = notes.add('two');
    const third = notes.add('three');
    notes.pin(first.id);
    notes.pin(third.id);
    assert.equal(notes.unpin(first.id), first);
    notes.unpin(first.id);
    assert.deepEqual(notes.list(), [third, first, second]);
    notes.unpin(third.id);
    assert.deepEqual(notes.list(), [first, second, third]);
});

test('pin and unpin reject unknown and removed IDs without changing the list', () => {
    const notes = new Notes();
    const first = notes.add('one');
    const second = notes.add('two');
    notes.pin(second.id);
    for (const method of ['pin', 'unpin']) {
        assert.throws(() => notes[method](99), /Unknown note id: 99/);
        assert.deepEqual(notes.list(), [second, first]);
    }
    notes.remove(second.id);
    for (const method of ['pin', 'unpin']) {
        assert.throws(() => notes[method](second.id), /Unknown note id: 2/);
        assert.deepEqual(notes.list(), [first]);
    }
});
