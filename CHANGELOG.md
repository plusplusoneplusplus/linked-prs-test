# Changelog

## Unreleased

- `duplicate`: adds a copy of an existing note with a new ID; rejects unknown IDs.
- `add`: adds a note and returns it.
- `get`: returns the note with the given ID; rejects unknown IDs.
- `list`: lists pinned notes first, preserving insertion order within each group.
- `remove`: removes a note for good; its id is never used again.
- `search`: finds notes that contain a text, ignoring case.
- `count`: says how many notes there are.
- `edit`: updates a note with trimmed, nonempty text; rejects unknown IDs.
- `pin`: pins an existing note so it lists first; rejects unknown IDs.
- `unpin`: restores an existing note to the unpinned group; rejects unknown IDs.
