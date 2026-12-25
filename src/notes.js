/** Notes kept in memory, in the order they were added. */
export class Notes {
    #notes = [];
    #nextId = 1;

    add(text) {
        if (!text.trim()) throw new Error('A note needs text');
        const note = { id: this.#nextId++, text: text.trim() };
        this.#notes.push(note);
        return note;
    }

    list() {
        return [...this.#notes];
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
    }

    count() {
        return this.#notes.length;
    }
}
