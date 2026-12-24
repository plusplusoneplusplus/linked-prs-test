/** Notes kept in memory, in the order they were added. */
export class Notes {
    #notes = [];

    add(text) {
        if (!text.trim()) throw new Error('A note needs text');
        const note = { id: this.#notes.length + 1, text: text.trim() };
        this.#notes.push(note);
        return note;
    }

    list() {
        return [...this.#notes];
    }
}
