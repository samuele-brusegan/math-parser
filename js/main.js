import { MathParserApp } from './app/MathParserApp.js';
import { EquationProcessor } from './processing/EquationProcessor.js';

/**
 * Entry point dell'applicazione.
 *
 * Qui vengono "approntate le variabili" per lavorare con le equazioni:
 *   - `app`       : controller principale (UI + modello)
 *   - `processor` : scaffold per l'elaborazione delle equazioni
 *   - `structured`: ultimo snapshot strutturato dell'intera collezione
 *   - `equations` : elenco piatto delle equazioni (struttura JSON)
 *   - `variables` : unione di tutte le variabili rilevate
 *
 * L'output strutturato non viene mostrato in pagina, ma è sempre disponibile
 * qui (e su `window.MathParser`) per poterci sperimentare comodamente dalla
 * console del browser.
 */

// --- Riferimenti DOM -------------------------------------------------------
const listEl = document.getElementById('equation-list');
const template = document.getElementById('equation-editor-template');
const addBtn = document.getElementById('add-equation');

// --- Istanze principali ----------------------------------------------------
const app = new MathParserApp({ listEl, template, addBtn });
const processor = new EquationProcessor();

// --- Variabili di lavoro (aggiornate a ogni modifica) ----------------------
let structured = null;   // snapshot completo della collezione
let equations = [];      // equations[].{ id, latex, sides, variables, ... }
let variables = [];      // unione di tutte le variabili

// Ogni volta che qualcosa cambia, teniamo aggiornate le variabili di lavoro
// e lo scaffold di elaborazione. È QUI che si aggancia la logica futura.
app.onChange((snapshot) => {
    structured = snapshot;
    equations = snapshot.equations;
    variables = snapshot.variables;

    processor.update(snapshot);

    // TODO: fare qualcosa con le equazioni (valutare, risolvere, esportare...).
    // Esempio:
    //   processor.setVariable('x', 3);
    //   processor.evaluate(equations[0].id);

    // Esposto per ispezione/debug dalla console del browser.
    window.MathParser = { app, processor, structured, equations, variables };
});

// --- Avvio -----------------------------------------------------------------
app.init({ seed: ['x^2+'] });

// Esposizione iniziale (prima del primo onChange asincrono).
window.MathParser = { app, processor, structured, equations, variables };
