import { LatexParser } from './LatexParser.js';

let _counter = 0;
function nextId() {
    _counter += 1;
    return `eq_${_counter}`;
}

/**
 * Rappresenta una singola equazione/espressione matematica.
 *
 * Mantiene il sorgente LaTeX come "fonte di verità" e deriva da esso una
 * rappresentazione strutturata (lati, relazione, variabili) tramite LatexParser.
 *
 * È un modello "osservabile": chi è interessato ai cambiamenti può registrare
 * un listener con `onChange`.
 */
export class Equation {
    /**
     * @param {object} [opts]
     * @param {string} [opts.latex=''] sorgente LaTeX iniziale
     * @param {string} [opts.id]       id esplicito (altrimenti generato)
     */
    constructor({ latex = '', id = null } = {}) {
        this.id = id || nextId();
        this._latex = latex;
        this._listeners = new Set();
        this._parser = new LatexParser();
        this._structure = this._parser.parse(this._latex);
    }

    /** Sorgente LaTeX corrente. */
    get latex() {
        return this._latex;
    }

    /** Aggiorna il LaTeX, ri-parsa e notifica i listener se è cambiato. */
    set latex(value) {
        const next = value == null ? '' : String(value);
        if (next === this._latex) return;
        this._latex = next;
        this._structure = this._parser.parse(next);
        this._emit();
    }

    /** Struttura derivata (lati, relazione, variabili, ...). */
    get structure() {
        return this._structure;
    }

    /** Lista dei nomi di variabile rilevati. */
    get variables() {
        return this._structure.variables;
    }

    /** Vero se l'equazione contiene una relazione (=, <, >, ...). */
    get isRelation() {
        return this._structure.relation !== null;
    }

    /** Vero se non c'è nulla di significativo da elaborare. */
    get isEmpty() {
        return this._latex.trim() === '';
    }

    /**
     * Registra un listener invocato a ogni modifica del LaTeX.
     * @param {(eq: Equation) => void} fn
     * @returns {() => void} funzione per annullare la registrazione
     */
    onChange(fn) {
        this._listeners.add(fn);
        return () => this._listeners.delete(fn);
    }

    _emit() {
        for (const fn of this._listeners) fn(this);
    }

    /** Rappresentazione serializzabile (per l'output strutturato / export). */
    toJSON() {
        return {
            id: this.id,
            latex: this._latex,
            isRelation: this.isRelation,
            relation: this._structure.relation,
            sides: this._structure.sides,
            terms: this._structure.terms,
            variables: this._structure.variables,
            functions: this._structure.functions,
        };
    }
}
