import { Equation } from './Equation.js';

/**
 * Insieme ordinato di Equation.
 *
 * Centralizza creazione/rimozione delle equazioni e propaga gli eventi:
 *   - 'add'    -> (equation)
 *   - 'remove' -> (equation)
 *   - 'change' -> (collection)   notifica "qualcosa è cambiato"
 *
 * Espone inoltre l'export strutturato dell'intera collezione, comodo per
 * passare i dati alla logica di elaborazione.
 */
export class EquationCollection {
    constructor() {
        /** @type {Equation[]} */
        this._equations = [];
        this._listeners = { add: new Set(), remove: new Set(), change: new Set() };
        this._unsubscribers = new Map();
    }

    /** @returns {Equation[]} copia dell'elenco interno. */
    get all() {
        return [...this._equations];
    }

    get size() {
        return this._equations.length;
    }

    /** Crea una nuova Equation, la aggiunge e la restituisce. */
    create(latex = '') {
        const eq = new Equation({ latex });
        return this.add(eq);
    }

    /** Aggiunge un'Equation esistente alla collezione. */
    add(equation) {
        this._equations.push(equation);
        // Quando l'equazione cambia, la collezione propaga un 'change'.
        const off = equation.onChange(() => this._emit('change', this));
        this._unsubscribers.set(equation.id, off);
        this._emit('add', equation);
        this._emit('change', this);
        return equation;
    }

    /** Rimuove un'equazione per id. */
    remove(id) {
        const index = this._equations.findIndex((e) => e.id === id);
        if (index === -1) return null;
        const [equation] = this._equations.splice(index, 1);
        const off = this._unsubscribers.get(id);
        if (off) off();
        this._unsubscribers.delete(id);
        this._emit('remove', equation);
        this._emit('change', this);
        return equation;
    }

    /** Recupera un'equazione per id. */
    get(id) {
        return this._equations.find((e) => e.id === id) || null;
    }

    /** Unione ordinata di tutte le variabili presenti nelle equazioni. */
    allVariables() {
        const set = new Set();
        for (const eq of this._equations) {
            for (const v of eq.variables) set.add(v);
        }
        return [...set].sort();
    }

    /** Rappresentazione strutturata dell'intera collezione. */
    toJSON() {
        return {
            count: this._equations.length,
            variables: this.allVariables(),
            equations: this._equations.map((e) => e.toJSON()),
        };
    }

    /**
     * Registra un listener per uno degli eventi ('add' | 'remove' | 'change').
     * @returns {() => void} funzione di unsubscribe
     */
    on(event, fn) {
        if (!this._listeners[event]) throw new Error(`Evento sconosciuto: ${event}`);
        this._listeners[event].add(fn);
        return () => this._listeners[event].delete(fn);
    }

    _emit(event, payload) {
        for (const fn of this._listeners[event]) fn(payload);
    }
}
