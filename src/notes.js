/** Notes kept in memory, listed pinned first, then in insertion order. */
export class Notes {
    #notes = [];
    #nextId = 1;
    #pinned = new Set();

    add(text) {
        if (!text.trim()) throw new Error('A note needs text');
        const note = { id: this.#nextId++, text: text.trim() };
        this.#notes.push(note);
        return note;
    }

    get(id) {
        const note = this.#notes.find(note => note.id === id);
        if (!note) throw new Error(`Unknown note id: ${id}`);
        return note;
    }

    duplicate(id) {
        return this.add(this.get(id).text);
    }

    list() {
        return [
            ...this.#notes.filter(note => this.#pinned.has(note.id)),
            ...this.#notes.filter(note => !this.#pinned.has(note.id)),
        ];
    }

    search(text) {
        const query = text.toLowerCase();
        return this.#notes.filter(note => note.text.toLowerCase().includes(query));
    }

    edit(id, text) {
        const note = this.#notes.find(note => note.id === id);
        if (!note) throw new Error(`Unknown note id: ${id}`);
        if (!text.trim()) throw new Error('A note needs text');
        note.text = text.trim();
        return note;
    }

    remove(id) {
        const index = this.#notes.findIndex(note => note.id === id);
        if (index === -1) throw new Error(`Unknown note id: ${id}`);
        this.#notes.splice(index, 1);
        this.#pinned.delete(id);
    }

    pin(id) {
        const note = this.#notes.find(note => note.id === id);
        if (!note) throw new Error(`Unknown note id: ${id}`);
        this.#pinned.add(id);
        return note;
    }

    unpin(id) {
        const note = this.#notes.find(note => note.id === id);
        if (!note) throw new Error(`Unknown note id: ${id}`);
        this.#pinned.delete(id);
        return note;
    }

    count() {
        return this.#notes.length;
    }
}
