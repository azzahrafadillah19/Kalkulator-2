// script.js
const exprEl = document.getElementById('expr');
const resultEl = document.getElementById('result');
const historyList = document.getElementById('historyList');
const degRadToggle = document.getElementById('degRadToggle');

let expression = '';
let DEG = true; // default degree mode

degRadToggle.addEventListener('click', () => {
    DEG = !DEG;
    degRadToggle.textContent = DEG ? 'DEG' : 'RAD';
});

// helpers
function updateDisplay() {
    exprEl.textContent = expression === '' ? '0' : expression;
    // result left as last calculated; we don't auto-evaluate here
}

function appendValue(v) {
    // for readability: avoid leading zeros like '00'
    expression += v;
    updateDisplay();
}

function allClear() {
    expression = '';
    resultEl.textContent = '0';
    updateDisplay();
}

function deleteLast() {
    expression = expression.slice(0, -1);
    updateDisplay();
}

// safe evaluate
function safeEval(src) {
    try {
        // Replace percent: e.g. "50%" -> "(50/100)"
        src = src.replace(/(\d+(\.\d+)?)%/g, '($1/100)');
        // disallow letters except Math.* allowed tokens (we only append Math.PI/Math.E ourselves)
        // Evaluate using Function constructor (safer than eval)
        // but still be cautious: ensure only allowed chars present
        if (/[^0-9+\-*/().,%MathPIEaeilncosrtanfgx ]/.test(src)) {
            // we allow characters used in Math identifiers, numbers, spaces, operators and % after replacement
            // if any unexpected char -> throw
            throw new Error('Karakter tidak valid');
        }
        // use Function to evaluate
        /* eslint no-new-func: "off" */
        const fn = new Function('return ' + src);
        const value = fn();
        if (typeof value === 'number' && isFinite(value)) return value;
        throw new Error('Hasil bukan angka');
    } catch (e) {
        throw e;
    }
}

function calculate() {
    if (!expression) return;
    try {
        const val = safeEval(expression);
        resultEl.textContent = formatNumber(val);
        addHistory(expression, val);
        expression = String(val); // allow continued calculations
        updateDisplay();
    } catch (e) {
        resultEl.textContent = 'Error';
        console.error(e);
    }
}

function formatNumber(n) {
    // show integer as is, else 8 decimal max trimmed
    if (Number.isInteger(n)) return n.toString();
    return parseFloat(n.toFixed(8)).toString();
}

function addHistory(expr, res) {
    const li = document.createElement('li');
    const e = document.createElement('div');
    e.className = 'expr';
    e.textContent = expr;
    const r = document.createElement('div');
    r.className = 'res';
    r.textContent = formatNumber(res);
    li.appendChild(e);
    li.appendChild(r);
    historyList.prepend(li);
}

// operations that operate on current evaluated value
function getCurrentValue() {
    if (!expression) return 0;
    try {
        return safeEval(expression);
    } catch {
        throw new Error('Tidak bisa evaluasi');
    }
}

function sqrt() {
    try {
        const v = getCurrentValue();
        if (v < 0) throw new Error('Negatif');
        const res = Math.sqrt(v);
        addHistory(`√(${expression})`, res);
        expression = String(res);
        resultEl.textContent = formatNumber(res);
        updateDisplay();
    } catch (e) {
        resultEl.textContent = 'Error';
    }
}

function cbrt() {
    try {
        const v = getCurrentValue();
        const res = Math.cbrt(v);
        addHistory(`∛(${expression})`, res);
        expression = String(res);
        resultEl.textContent = formatNumber(res);
        updateDisplay();
    } catch (e) {
        resultEl.textContent = 'Error';
    }
}

function pow2() {
    try {
        const v = getCurrentValue();
        const res = Math.pow(v, 2);
        addHistory(`(${expression})^2`, res);
        expression = String(res);
        resultEl.textContent = formatNumber(res);
        updateDisplay();
    } catch (e) {
        resultEl.textContent = 'Error';
    }
}

function pow3() {
    try {
        const v = getCurrentValue();
        const res = Math.pow(v, 3);
        addHistory(`(${expression})^3`, res);
        expression = String(res);
        resultEl.textContent = formatNumber(res);
        updateDisplay();
    } catch (e) {
        resultEl.textContent = 'Error';
    }
}

function factorial() {
    try {
        const v = getCurrentValue();
        if (v < 0 || !Number.isInteger(v)) throw new Error('Faktorial butuh bilangan bulat >=0');
        let res = 1;
        for (let i = 2; i <= v; i++) res *= i;
        addHistory(`${v}!`, res);
        expression = String(res);
        resultEl.textContent = formatNumber(res);
        updateDisplay();
    } catch (e) {
        resultEl.textContent = 'Error';
    }
}

// trig: wrap expression into sin/cos/tan calculation
function applyTrig(fnName) {
    try {
        const v = getCurrentValue();
        const angle = DEG ? (v * Math.PI / 180) : v;
        let res;
        if (fnName === 'sin') res = Math.sin(angle);
        else if (fnName === 'cos') res = Math.cos(angle);
        else res = Math.tan(angle);
        // tidy very small values to 0
        if (Math.abs(res) < 1e-12) res = 0;
        addHistory(`${fnName}(${expression})`, res);
        expression = String(res);
        resultEl.textContent = formatNumber(res);
        updateDisplay();
    } catch (e) {
        resultEl.textContent = 'Error';
    }
}

// init
updateDisplay();
resultEl.textContent = '0';
