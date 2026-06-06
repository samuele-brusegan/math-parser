/**
 * Componente UI per una singola Equation.
 *
 * Collega un campo editabile MathQuill (input visuale -> LaTeX) al modello
 * Equation, che resta la sorgente di verità. Si occupa anche di clonare il
 * <template> e di emettere la richiesta di rimozione verso il controller.
 *
 * NB: la rappresentazione strutturata derivata dall'equazione non viene
 * mostrata nella UI, ma resta disponibile sul modello (equation.structure)
 * e attraverso gli eventi della collezione per l'elaborazione.
 */
export class EquationEditor {
    /**
     * @param {object} opts
     * @param {import('../models/Equation.js').Equation} opts.equation
     * @param {HTMLTemplateElement} opts.template
     * @param {(equation) => void} opts.onRemove callback alla rimozione
     */
    constructor({ equation, template, onRemove }) {
        this.equation = equation;
        this.onRemove = onRemove;

        this.el = template.content.firstElementChild.cloneNode(true);
        this.el.dataset.equationId = equation.id;

        this._labelEl = this.el.querySelector('[data-equation-label]');
        this._fieldEl = this.el.querySelector('[data-math-field]');
        this._removeBtn = this.el.querySelector('[data-remove]');

        this._labelEl.textContent = equation.id;

        this._initMathField();
        this._removeBtn.addEventListener('click', () => this.onRemove(this.equation));
    }

    /** Inizializza il campo MathQuill e collega l'evento di edit al modello. */
    _initMathField() {
        const MQ = window.MathQuill.getInterface(2);
        this._mathField = MQ.MathField(this._fieldEl, {
            spaceBehavesLikeTab: true,
            handlers: {
                edit: (field) => {
                    // L'utente ha modificato: il modello diventa la fonte e
                    // farà partire la catena di aggiornamenti (output/processore).
                    this.equation.latex = field.latex();
                },
            },
        });

        if (this.equation.latex) {
            this._mathField.latex(this.equation.latex);
        }
    }

    /** Dà il focus al campo (utile dopo l'aggiunta di una nuova equazione). */
    focus() {
        if (this._mathField) this._mathField.focus();
    }

    /** Rimuove il nodo dal DOM. */
    destroy() {
        this.el.remove();
    }
}
