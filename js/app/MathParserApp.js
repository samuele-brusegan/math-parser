import { EquationCollection } from '../models/EquationCollection.js';
import { EquationEditor } from '../ui/EquationEditor.js';

/**
 * Controller principale dell'applicazione.
 *
 * Mette insieme modello (EquationCollection) e UI (EquationEditor), e fa da
 * "facade" per il resto del codice: chi vuole lavorare con le equazioni può
 * registrarsi con `onChange` e leggere `toStructured()`.
 *
 * La rappresentazione strutturata NON viene mostrata in pagina: resta
 * disponibile a livello di dato per l'elaborazione.
 */
export class MathParserApp {
    /**
     * @param {object} opts
     * @param {HTMLElement}          opts.listEl   contenitore degli editor
     * @param {HTMLTemplateElement}  opts.template template del singolo editor
     * @param {HTMLElement}          opts.addBtn   bottone "aggiungi"
     */
    constructor({ listEl, template, addBtn }) {
        this.listEl = listEl;
        this.template = template;
        this.addBtn = addBtn;

        this.collection = new EquationCollection();
        /** @type {Map<string, EquationEditor>} */
        this._editors = new Map();
        this._changeListeners = new Set();
    }

    /** Avvia l'app: collega gli eventi e crea una prima equazione. */
    init({ seed = ['x^2+'] } = {}) {
        this.addBtn.addEventListener('click', () => this.addEquation());

        // La UI degli editor reagisce ad add/remove sulla collezione.
        this.collection.on('add', (eq) => this._mountEditor(eq));
        this.collection.on('remove', (eq) => this._unmountEditor(eq));
        // Ogni cambiamento notifica i consumer esterni (con i dati strutturati).
        this.collection.on('change', () => this._onChange());

        for (const latex of seed) this.collection.create(latex);
        return this;
    }

    /** Crea una nuova equazione vuota e mette il focus sul suo editor. */
    addEquation(latex = '') {
        const eq = this.collection.create(latex);
        const editor = this._editors.get(eq.id);
        if (editor) editor.focus();
        return eq;
    }

    /** Rappresentazione strutturata corrente (per l'elaborazione esterna). */
    toStructured() {
        return this.collection.toJSON();
    }

    /**
     * Registra un consumer notificato a ogni cambiamento (con i dati strutturati).
     * @param {(structured: object) => void} fn
     * @returns {() => void} unsubscribe
     */
    onChange(fn) {
        this._changeListeners.add(fn);
        return () => this._changeListeners.delete(fn);
    }

    // --- interni -----------------------------------------------------------

    _mountEditor(equation) {
        const editor = new EquationEditor({
            equation,
            template: this.template,
            onRemove: (eq) => this.collection.remove(eq.id),
        });
        this._editors.set(equation.id, editor);
        this.listEl.appendChild(editor.el);
    }

    _unmountEditor(equation) {
        const editor = this._editors.get(equation.id);
        if (editor) {
            editor.destroy();
            this._editors.delete(equation.id);
        }
    }

    _onChange() {
        const structured = this.toStructured();
        for (const fn of this._changeListeners) fn(structured);
    }
}
