/**
 * Punto di partenza per "fare cose" con le equazioni.
 *
 * Questa classe NON implementa ancora algebra/risoluzione: è lo scaffold
 * pensato per essere esteso. Riceve lo stato strutturato (lo stesso prodotto
 * da MathParserApp.toStructured()) e mette a disposizione variabili e metodi
 * stub già cablati con l'app.
 *
 * Idee di estensione (TODO):
 *   - costruire un AST a partire dal LaTeX (vedi LatexParser)
 *   - valutare numericamente un'equazione dato un assegnamento di variabili
 *   - risolvere/semplificare (eventualmente delegando a una libreria CAS)
 *   - verificare la consistenza dimensionale, ecc.
 */
export class EquationProcessor {
    constructor() {
        // --- Variabili di stato pronte all'uso -----------------------------

        /** Ultimo snapshot strutturato ricevuto dall'app. @type {object|null} */
        this.structured = null;

        /** Elenco "piatto" delle equazioni dell'ultimo snapshot. @type {object[]} */
        this.equations = [];

        /** Tutte le variabili rilevate (unione). @type {string[]} */
        this.variables = [];

        /**
         * Assegnamento variabile -> valore numerico, da popolare quando si
         * vorrà valutare le equazioni. @type {Record<string, number>}
         */
        this.assignments = {};
    }

    /** Aggiorna lo stato interno con un nuovo snapshot strutturato. */
    update(structured) {
        this.structured = structured;
        this.equations = structured.equations || [];
        this.variables = structured.variables || [];
        return this;
    }

    /** Imposta il valore di una variabile (per future valutazioni). */
    setVariable(name, value) {
        this.assignments[name] = value;
        return this;
    }

    /**
     * STUB: valuta numericamente un'equazione dato l'assegnamento corrente.
     * Da implementare quando servirà.
     */
    evaluate(/* equationId */) {
        throw new Error('EquationProcessor.evaluate: non ancora implementato.');
    }

    /**
     * STUB: risolve/semplifica un'equazione.
     * Da implementare quando servirà.
     */
    solve(/* equationId */) {
        throw new Error('EquationProcessor.solve: non ancora implementato.');
    }
}
