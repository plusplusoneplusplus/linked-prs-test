# linked-prs-test

A throwaway repo to try CoC's linked pull requests: one large task split into pull requests that build on each other.
CoC merges them by itself once their checks pass.

`src/notes.js` keeps notes in memory. Run the tests with `npm test`.

## Methods

- `notes.duplicate(id)`: adds a copy with a new ID; throws for unknown IDs.
- `notes.add(text)`
- `notes.get(id)`: returns the matching note; throws for unknown IDs.
- `notes.list()`: returns pinned notes first, preserving insertion order within each group.
- `notes.search(text)`
- `notes.remove(id)`
- `notes.edit(id, text)`: updates a note with trimmed text and returns it; throws for unknown IDs or blank text.
- `notes.count()`
- `notes.pin(id)`: pins an existing note and returns it; throws for unknown IDs.
- `notes.unpin(id)`: restores a note to the unpinned group and returns it; throws for unknown IDs.

## Command line

Run one or more commands in order, in a single process:

```text
node bin/notes.js (add <text> | list | get <id> | duplicate <id> | remove <id> | search <text> | edit <id> <text> | pin <id> | unpin <id>) ...
```

Quote text containing spaces. Each `add` or `search` takes exactly one text argument,
even if that argument is a command word. `add` prints the new note as `id: text`;
`list` prints pinned notes first, then unpinned notes, each in insertion order.
`search` prints matching notes in insertion order, one per line.
Search matches substrings without regard to case; `search ""` matches all notes.
An empty result prints nothing. `remove` takes a positive integer ID and prints
`Removed <id>`. Removed IDs are never reused within a run.

`get <id>` prints one note as `id: text`. `duplicate <id>` adds a copy with a
new ID and prints it in the same format. Both take positive integer IDs and
reject unknown IDs. For example, `node bin/notes.js add "Buy milk" get 1 duplicate 1`
prints `1: Buy milk`, `1: Buy milk`, and `2: Buy milk` on separate lines.

`edit <id> <text>` replaces a note's text and prints the updated note.
`pin <id>` and `unpin <id>` set or clear its pinned state and print the note.
These commands take positive integer IDs. Edit takes exactly one text argument,
even if it is a command word. Pinning or unpinning twice has the same effect as once.

Complete example:

```sh
node bin/notes.js add "Buy milk" add "Call Sam" list search "MILK" remove 1 add "Buy tea" list
```

Output:

```text
1: Buy milk
2: Call Sam
1: Buy milk
2: Call Sam
1: Buy milk
Removed 1
3: Buy tea
2: Call Sam
3: Buy tea
```

All commands share one in-memory collection. Nothing persists between runs;
the next invocation starts empty with ID 1. Unknown commands, missing arguments,
blank note text, and invalid or unknown IDs print an error and usage to stderr,
stop further commands, and exit with status 1. Earlier commands have already run.
Successful runs exit with status 0. Running without commands is an error.
