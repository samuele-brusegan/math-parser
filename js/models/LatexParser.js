/**
 * Parser LaTeX leggero.
 *
 * NON è un parser completo: il suo scopo è estrarre, da una stringa LaTeX,
 * una rappresentazione strutturata "abbastanza buona" su cui poi lavorare:
 *   - la relazione di alto livello (=, <, >, \le, \ge, \neq, ...)
 *   - i lati (left/right) rispetto a quella relazione
 *   - i termini di primo livello (separati da + / -)
 *   - le variabili (simboli e lettere singole, escluse le costanti note)
 *   - le funzioni/comandi usati (\frac, \sin, \sqrt, ...)
 *
 * Per esigenze più avorate (AST completo, algebra) qui c'è un punto di
 * estensione naturale: basta arricchire `parse`.
 */
export class LatexParser {
    constructor() {
        // Relazioni riconosciute, ordinate per lunghezza così da matchare
        // prima i comandi (\le) rispetto ai singoli caratteri (<).
        this._relations = [
            { token: '\\leq', symbol: '≤' },
            { token: '\\geq', symbol: '≥' },
            { token: '\\neq', symbol: '≠' },
            { token: '\\le', symbol: '≤' },
            { token: '\\ge', symbol: '≥' },
            { token: '\\approx', symbol: '≈' },
            { token: '=', symbol: '=' },
            { token: '<', symbol: '<' },
            { token: '>', symbol: '>' },
        ];

        // Costanti / lettere che non vanno considerate "variabili".
        this._constants = new Set(['e', 'i', '\\pi', '\\infty']);

        // Comandi LaTeX che NON sono variabili (funzioni, operatori, layout).
        this._knownCommands = new Set([
            'frac', 'sqrt', 'sum', 'int', 'prod', 'lim',
            'sin', 'cos', 'tan', 'cot', 'sec', 'csc',
            'log', 'ln', 'exp', 'left', 'right', 'cdot',
            'times', 'div', 'pm', 'mp', 'pi', 'theta',
            'alpha', 'beta', 'gamma', 'delta', 'lambda',
            'mu', 'sigma', 'omega', 'phi', 'infty',
        ]);

        // Lettere greche che, se usate da sole, contano come variabili.
        this._greekVars = new Set([
            'alpha', 'beta', 'gamma', 'delta', 'theta',
            'lambda', 'mu', 'sigma', 'omega', 'phi', 'rho',
        ]);
    }

    /**
     * @param {string} latex
     * @returns {{
     *   raw: string,
     *   relation: string|null,
     *   sides: { left: string, right: string|null },
     *   terms: string[],
     *   variables: string[],
     *   functions: string[]
     * }}
     */
    parse(latex) {
        const raw = (latex || '').trim();

        const { relation, left, right } = this._splitRelation(raw);
        const sideForTerms = right !== null ? left : raw;

        return {
            raw,
            relation,
            sides: { left, right },
            terms: this._splitTopLevelTerms(sideForTerms),
            variables: this._extractVariables(raw),
            functions: this._extractFunctions(raw),
        };
    }

    /** Divide la stringa al primo operatore relazionale di primo livello. */
    _splitRelation(latex) {
        for (let i = 0; i < latex.length; i += 1) {
            for (const rel of this._relations) {
                if (latex.startsWith(rel.token, i)) {
                    return {
                        relation: rel.symbol,
                        left: latex.slice(0, i).trim(),
                        right: latex.slice(i + rel.token.length).trim(),
                    };
                }
            }
        }
        return { relation: null, left: latex, right: null };
    }

    /**
     * Spezza un'espressione nei termini di primo livello separati da + / -,
     * ignorando i segni all'interno di parentesi graffe (es. argomenti di \frac).
     */
    _splitTopLevelTerms(expr) {
        const terms = [];
        let depth = 0;
        let current = '';

        for (let i = 0; i < expr.length; i += 1) {
            const ch = expr[i];
            if (ch === '{' || ch === '(' || ch === '[') depth += 1;
            else if (ch === '}' || ch === ')' || ch === ']') depth -= 1;

            const isSplit = (ch === '+' || ch === '-') && depth === 0 && current.trim() !== '';
            if (isSplit) {
                terms.push(current.trim());
                current = ch;
            } else {
                current += ch;
            }
        }
        if (current.trim() !== '') terms.push(current.trim());
        return terms;
    }

    /** Estrae le variabili: lettere singole + lettere greche non-costanti. */
    _extractVariables(latex) {
        const found = new Set();

        // Lettere greche da comando: \alpha, \theta, ...
        const greekRe = /\\([a-zA-Z]+)/g;
        let m;
        while ((m = greekRe.exec(latex)) !== null) {
            if (this._greekVars.has(m[1])) found.add(`\\${m[1]}`);
        }

        // Rimuovo i comandi LaTeX per non scambiare i loro nomi per variabili.
        const withoutCommands = latex.replace(/\\[a-zA-Z]+/g, ' ');

        // Lettere singole rimaste = variabili candidate.
        const letterRe = /[a-zA-Z]/g;
        while ((m = letterRe.exec(withoutCommands)) !== null) {
            const letter = m[0];
            if (!this._constants.has(letter)) found.add(letter);
        }

        return [...found].sort();
    }

    /** Estrae i comandi/funzioni LaTeX riconosciuti effettivamente usati. */
    _extractFunctions(latex) {
        const found = new Set();
        const cmdRe = /\\([a-zA-Z]+)/g;
        let m;
        while ((m = cmdRe.exec(latex)) !== null) {
            const name = m[1];
            const isConstant = name === 'pi' || name === 'infty';
            if (this._knownCommands.has(name) && !this._greekVars.has(name) && !isConstant) {
                found.add(name);
            }
        }
        return [...found].sort();
    }
}
