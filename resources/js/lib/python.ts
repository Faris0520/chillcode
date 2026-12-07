export type PythonTokenType = 'comment' | 'string' | 'keyword' | 'builtin' | 'number' | 'operator' | 'plain';

export interface PythonToken {
    type: PythonTokenType;
    value: string;
}

const KEYWORDS = new Set([
    'def',
    'return',
    'if',
    'elif',
    'else',
    'for',
    'while',
    'in',
    'and',
    'or',
    'not',
    'break',
    'continue',
    'True',
    'False',
    'None',
    'pass',
    'import',
    'from',
    'as',
    'class',
    'try',
    'except',
]);

const BUILTINS = new Set(['print', 'input', 'int', 'float', 'str', 'bool', 'len', 'range', 'type', 'list', 'dict', 'set', 'abs', 'max', 'min', 'sum']);

const TOKEN_REGEX = /(#.*$)|([fFbBrRuU]?"(?:\\.|[^"\\])*"|[fFbBrRuU]?'(?:\\.|[^'\\])*')|\b(\d+(?:\.\d+)?)\b|\b([A-Za-z_][A-Za-z0-9_]*)\b|([=<>!+\-*/%:]+)|([^#"'A-Za-z0-9_=<>!+\-*/%:]+)/g;

export function tokenizePythonLine(line: string): PythonToken[] {
    if (line === '') {
        return [{ type: 'plain', value: ' ' }];
    }

    const tokens: PythonToken[] = [];
    let lastIndex = 0;

    for (const match of line.matchAll(TOKEN_REGEX)) {
        const index = match.index ?? 0;
        if (index > lastIndex) {
            tokens.push({ type: 'plain', value: line.slice(lastIndex, index) });
        }

        const [full, comment, str, num, ident, op] = match;
        if (comment !== undefined) {
            tokens.push({ type: 'comment', value: comment });
        } else if (str !== undefined) {
            tokens.push({ type: 'string', value: str });
        } else if (num !== undefined) {
            tokens.push({ type: 'number', value: num });
        } else if (ident !== undefined) {
            if (KEYWORDS.has(ident)) {
                tokens.push({ type: 'keyword', value: ident });
            } else if (BUILTINS.has(ident)) {
                tokens.push({ type: 'builtin', value: ident });
            } else {
                tokens.push({ type: 'plain', value: ident });
            }
        } else if (op !== undefined) {
            tokens.push({ type: 'operator', value: op });
        } else {
            tokens.push({ type: 'plain', value: full });
        }

        lastIndex = index + full.length;
    }

    if (lastIndex < line.length) {
        tokens.push({ type: 'plain', value: line.slice(lastIndex) });
    }

    return tokens;
}

/* ============================================================================
   Safe Mini Python Evaluator for Beginner Lesson Examples (no eval / Function)
   ============================================================================ */

type PyVal = string | number | boolean | null | PyVal[];

interface PyFunc {
    params: string[];
    body: RawLine[];
}

interface RawLine {
    indent: number;
    text: string;
}

interface ExecSignal {
    type: 'return' | 'break' | 'continue';
    value?: PyVal;
}

function stripInlineComment(line: string): string {
    let inSingle = false;
    let inDouble = false;

    for (let i = 0; i < line.length; i += 1) {
        const ch = line[i];
        const prev = i > 0 ? line[i - 1] : '';

        if (ch === "'" && !inDouble && prev !== '\\') {
            inSingle = !inSingle;
        } else if (ch === '"' && !inSingle && prev !== '\\') {
            inDouble = !inDouble;
        } else if (ch === '#' && !inSingle && !inDouble) {
            return line.slice(0, i).trimEnd();
        }
    }

    return line.trimEnd();
}

function splitTopLevel(input: string, delimiter: string): string[] {
    const parts: string[] = [];
    let current = '';
    let depth = 0;
    let inSingle = false;
    let inDouble = false;

    for (let i = 0; i < input.length; i += 1) {
        const ch = input[i];
        const prev = i > 0 ? input[i - 1] : '';

        if (ch === "'" && !inDouble && prev !== '\\') {
            inSingle = !inSingle;
            current += ch;
            continue;
        }
        if (ch === '"' && !inSingle && prev !== '\\') {
            inDouble = !inDouble;
            current += ch;
            continue;
        }

        if (!inSingle && !inDouble) {
            if (ch === '(' || ch === '[') depth += 1;
            else if (ch === ')' || ch === ']') depth -= 1;

            if (depth === 0 && input.slice(i, i + delimiter.length) === delimiter) {
                parts.push(current.trim());
                current = '';
                i += delimiter.length - 1;
                continue;
            }
        }

        current += ch;
    }

    if (current.trim() !== '') {
        parts.push(current.trim());
    }

    return parts;
}

function formatPyVal(val: PyVal): string {
    if (val === null) return 'None';
    if (typeof val === 'boolean') return val ? 'True' : 'False';
    if (Array.isArray(val)) {
        return `[${val.map((item) => (typeof item === 'string' ? `'${item}'` : formatPyVal(item))).join(', ')}]`;
    }
    return String(val);
}

function isTruthy(val: PyVal): boolean {
    if (val === null || val === false || val === 0 || val === '') return false;
    if (Array.isArray(val)) return val.length > 0;
    return true;
}

function sampleInputForPrompt(prompt: string): string {
    const lower = prompt.toLowerCase();
    if (lower.includes('age') || lower.includes('umur') || lower.includes('usia')) return '20';
    if (lower.includes('score') || lower.includes('nilai')) return '85';
    if (lower.includes('number') || lower.includes('angka')) return '7';
    if (lower.includes('name') || lower.includes('nama')) return 'Budi';
    return 'ChillCode';
}

export function simulatePythonOutput(code: string): string[] | null {
    const rawLines: RawLine[] = [];

    for (const raw of code.split('\n')) {
        const cleaned = stripInlineComment(raw);
        if (cleaned.trim() === '') continue;
        const indent = raw.length - raw.trimStart().length;
        rawLines.push({ indent, text: cleaned.trim() });
    }

    if (rawLines.length === 0) {
        return null;
    }

    const output: string[] = [];
    const functions = new Map<string, PyFunc>();
    let opsCount = 0;
    const MAX_OPS = 250;

    function evalExpr(rawExpr: string, env: Map<string, PyVal>): PyVal {
        const expr = rawExpr.trim();
        if (expr === '') return null;

        // Parenthesized expression
        if (expr.startsWith('(') && expr.endsWith(')')) {
            let depth = 0;
            let wrapsAll = true;
            for (let i = 0; i < expr.length; i += 1) {
                if (expr[i] === '(') depth += 1;
                if (expr[i] === ')') depth -= 1;
                if (depth === 0 && i < expr.length - 1) {
                    wrapsAll = false;
                    break;
                }
            }
            if (wrapsAll) return evalExpr(expr.slice(1, -1), env);
        }

        // Boolean OR / AND / NOT
        const orParts = splitTopLevel(expr, ' or ');
        if (orParts.length > 1) {
            return orParts.some((part) => isTruthy(evalExpr(part, env)));
        }
        const andParts = splitTopLevel(expr, ' and ');
        if (andParts.length > 1) {
            return andParts.every((part) => isTruthy(evalExpr(part, env)));
        }
        if (expr.startsWith('not ')) {
            return !isTruthy(evalExpr(expr.slice(4), env));
        }

        // Comparisons
        for (const op of ['==', '!=', '>=', '<=', '>', '<'] as const) {
            const parts = splitTopLevel(expr, ` ${op} `);
            if (parts.length === 2) {
                const left = evalExpr(parts[0], env);
                const right = evalExpr(parts[1], env);
                if (op === '==') return left === right;
                if (op === '!=') return left !== right;
                if (typeof left === 'number' && typeof right === 'number') {
                    if (op === '>=') return left >= right;
                    if (op === '<=') return left <= right;
                    if (op === '>') return left > right;
                    if (op === '<') return left < right;
                }
                return false;
            }
        }

        // Arithmetic (+, -, *, /, //, %)
        for (const op of [' + ', ' - '] as const) {
            const parts = splitTopLevel(expr, op);
            if (parts.length > 1) {
                return parts.slice(1).reduce<PyVal>((acc, part) => {
                    const rhs = evalExpr(part, env);
                    if (op === ' + ') {
                        if (typeof acc === 'string' || typeof rhs === 'string') {
                            return `${formatPyVal(acc)}${formatPyVal(rhs)}`;
                        }
                        return Number(acc) + Number(rhs);
                    }
                    return Number(acc) - Number(rhs);
                }, evalExpr(parts[0], env));
            }
        }

        for (const op of [' // ', ' * ', ' / ', ' % '] as const) {
            const parts = splitTopLevel(expr, op);
            if (parts.length > 1) {
                return parts.slice(1).reduce<PyVal>((acc, part) => {
                    const rhs = Number(evalExpr(part, env));
                    const lhs = Number(acc);
                    if (op === ' * ') return lhs * rhs;
                    if (op === ' / ') return rhs === 0 ? 0 : lhs / rhs;
                    if (op === ' // ') return rhs === 0 ? 0 : Math.floor(lhs / rhs);
                    return rhs === 0 ? 0 : lhs % rhs;
                }, evalExpr(parts[0], env));
            }
        }

        // Literals
        if (expr === 'True') return true;
        if (expr === 'False') return false;
        if (expr === 'None') return null;

        // f-string
        if ((expr.startsWith('f"') && expr.endsWith('"')) || (expr.startsWith("f'") && expr.endsWith("'"))) {
            const inner = expr.slice(2, -1);
            return inner.replace(/\{([^}]+)\}/g, (_, innerExpr: string) => formatPyVal(evalExpr(innerExpr, env)));
        }

        // String literal
        if ((expr.startsWith('"') && expr.endsWith('"')) || (expr.startsWith("'") && expr.endsWith("'"))) {
            return expr.slice(1, -1);
        }

        // Number literal
        if (/^-?\d+(?:\.\d+)?$/.test(expr)) {
            return Number(expr);
        }

        // List literal
        if (expr.startsWith('[') && expr.endsWith(']')) {
            const inner = expr.slice(1, -1).trim();
            if (inner === '') return [];
            return splitTopLevel(inner, ',').map((item) => evalExpr(item, env));
        }

        // List indexing: arr[idx]
        const indexMatch = /^([A-Za-z_][A-Za-z0-9_]*)\[(.+)\]$/.exec(expr);
        if (indexMatch) {
            const listVal = env.get(indexMatch[1]);
            const idx = Number(evalExpr(indexMatch[2], env));
            if (Array.isArray(listVal)) {
                const resolvedIdx = idx < 0 ? listVal.length + idx : idx;
                return listVal[resolvedIdx] ?? null;
            }
        }

        // Function calls
        const callMatch = /^([A-Za-z_][A-Za-z0-9_]*)\((.*)\)$/.exec(expr);
        if (callMatch) {
            const fnName = callMatch[1];
            const argsRaw = callMatch[2].trim();
            const args = argsRaw === '' ? [] : splitTopLevel(argsRaw, ',').map((arg) => evalExpr(arg, env));

            if (fnName === 'input') {
                const prompt = args[0] !== undefined ? formatPyVal(args[0]) : '';
                const sample = sampleInputForPrompt(prompt);
                output.push(`${prompt}${sample}`);
                return sample;
            }
            if (fnName === 'int') return Number.parseInt(String(args[0] ?? '0'), 10);
            if (fnName === 'float') return Number.parseFloat(String(args[0] ?? '0'));
            if (fnName === 'str') return formatPyVal(args[0] ?? '');
            if (fnName === 'bool') return isTruthy(args[0] ?? false);
            if (fnName === 'len') {
                const target = args[0];
                if (Array.isArray(target) || typeof target === 'string') return target.length;
                return 0;
            }
            if (fnName === 'range') {
                let start = 0;
                let stop = 0;
                let step = 1;
                if (args.length === 1) stop = Number(args[0]);
                else if (args.length >= 2) {
                    start = Number(args[0]);
                    stop = Number(args[1]);
                    if (args.length >= 3) step = Number(args[2]) || 1;
                }
                const seq: number[] = [];
                for (let n = start; step > 0 ? n < stop : n > stop; n += step) {
                    seq.push(n);
                    if (seq.length > 50) break;
                }
                return seq;
            }
            if (fnName === 'type') {
                const v = args[0];
                if (typeof v === 'boolean') return "<class 'bool'>";
                if (typeof v === 'number') return Number.isInteger(v) ? "<class 'int'>" : "<class 'float'>";
                if (typeof v === 'string') return "<class 'str'>";
                if (Array.isArray(v)) return "<class 'list'>";
                return "<class 'NoneType'>";
            }

            const userFn = functions.get(fnName);
            if (userFn) {
                const localEnv = new Map(env);
                userFn.params.forEach((param, idx) => {
                    localEnv.set(param, args[idx] ?? null);
                });
                const signal = execBlock(userFn.body, localEnv);
                if (signal?.type === 'return') {
                    return signal.value ?? null;
                }
                return null;
            }
        }

        // Variable lookup
        if (env.has(expr)) {
            return env.get(expr) ?? null;
        }

        return null;
    }

    function collectBlock(lines: RawLine[], startIdx: number, parentIndent: number): { block: RawLine[]; nextIdx: number } {
        const block: RawLine[] = [];
        let cursor = startIdx;
        while (cursor < lines.length && lines[cursor].indent > parentIndent) {
            block.push(lines[cursor]);
            cursor += 1;
        }
        return { block, nextIdx: cursor };
    }

    function execBlock(lines: RawLine[], env: Map<string, PyVal>): ExecSignal | null {
        let i = 0;
        while (i < lines.length) {
            opsCount += 1;
            if (opsCount > MAX_OPS) return null;

            const current = lines[i];
            const { indent, text } = current;

            if (text === 'break') return { type: 'break' };
            if (text === 'continue') return { type: 'continue' };
            if (text === 'pass') {
                i += 1;
                continue;
            }

            if (text.startsWith('return')) {
                const rest = text.slice(6).trim();
                return { type: 'return', value: rest ? evalExpr(rest, env) : null };
            }

            // Function definition
            const defMatch = /^def\s+([A-Za-z_][A-Za-z0-9_]*)\(([^)]*)\):$/.exec(text);
            if (defMatch) {
                const name = defMatch[1];
                const params = defMatch[2]
                    .split(',')
                    .map((p) => p.trim())
                    .filter(Boolean);
                const { block, nextIdx } = collectBlock(lines, i + 1, indent);
                functions.set(name, { params, body: block });
                i = nextIdx;
                continue;
            }

            // if / elif / else chain
            if (text.startsWith('if ') && text.endsWith(':')) {
                const branches: { cond: string | null; body: RawLine[] }[] = [];
                const firstCond = text.slice(3, -1).trim();
                const first = collectBlock(lines, i + 1, indent);
                branches.push({ cond: firstCond, body: first.block });
                let cursor = first.nextIdx;

                while (cursor < lines.length && lines[cursor].indent === indent) {
                    const nextText = lines[cursor].text;
                    if (nextText.startsWith('elif ') && nextText.endsWith(':')) {
                        const elifCond = nextText.slice(5, -1).trim();
                        const res = collectBlock(lines, cursor + 1, indent);
                        branches.push({ cond: elifCond, body: res.block });
                        cursor = res.nextIdx;
                    } else if (nextText === 'else:') {
                        const res = collectBlock(lines, cursor + 1, indent);
                        branches.push({ cond: null, body: res.block });
                        cursor = res.nextIdx;
                        break;
                    } else {
                        break;
                    }
                }

                for (const branch of branches) {
                    if (branch.cond === null || isTruthy(evalExpr(branch.cond, env))) {
                        const sig = execBlock(branch.body, env);
                        if (sig) return sig;
                        break;
                    }
                }

                i = cursor;
                continue;
            }

            // for loop
            const forMatch = /^for\s+([A-Za-z_][A-Za-z0-9_]*)\s+in\s+(.+):$/.exec(text);
            if (forMatch) {
                const iterVar = forMatch[1];
                const iterable = evalExpr(forMatch[2], env);
                const { block, nextIdx } = collectBlock(lines, i + 1, indent);

                if (Array.isArray(iterable)) {
                    for (const item of iterable) {
                        env.set(iterVar, item);
                        const sig = execBlock(block, env);
                        if (sig?.type === 'break') break;
                        if (sig?.type === 'return') return sig;
                    }
                }
                i = nextIdx;
                continue;
            }

            // while loop
            if (text.startsWith('while ') && text.endsWith(':')) {
                const cond = text.slice(6, -1).trim();
                const { block, nextIdx } = collectBlock(lines, i + 1, indent);
                let guard = 0;

                while (isTruthy(evalExpr(cond, env)) && guard < 100) {
                    guard += 1;
                    const sig = execBlock(block, env);
                    if (sig?.type === 'break') break;
                    if (sig?.type === 'return') return sig;
                }
                i = nextIdx;
                continue;
            }

            // print(...)
            const printMatch = /^print\((.*)\)$/.exec(text);
            if (printMatch) {
                const inner = printMatch[1].trim();
                const args = inner === '' ? [] : splitTopLevel(inner, ',').map((arg) => formatPyVal(evalExpr(arg, env)));
                output.push(args.join(' '));
                i += 1;
                continue;
            }

            // list.append(...)
            const appendMatch = /^([A-Za-z_][A-Za-z0-9_]*)\.append\((.+)\)$/.exec(text);
            if (appendMatch) {
                const target = env.get(appendMatch[1]);
                if (Array.isArray(target)) {
                    target.push(evalExpr(appendMatch[2], env));
                }
                i += 1;
                continue;
            }

            // list[idx] = val
            const indexAssignMatch = /^([A-Za-z_][A-Za-z0-9_]*)\[(.+)\]\s*=\s*(.+)$/.exec(text);
            if (indexAssignMatch) {
                const target = env.get(indexAssignMatch[1]);
                const idx = Number(evalExpr(indexAssignMatch[2], env));
                if (Array.isArray(target) && idx >= 0 && idx < target.length) {
                    target[idx] = evalExpr(indexAssignMatch[3], env);
                }
                i += 1;
                continue;
            }

            // Compound assignment (+=, -=)
            const compoundMatch = /^([A-Za-z_][A-Za-z0-9_]*)\s*(\+=|-=)\s*(.+)$/.exec(text);
            if (compoundMatch) {
                const varName = compoundMatch[1];
                const op = compoundMatch[2];
                const currentVal = Number(env.get(varName) ?? 0);
                const rhs = Number(evalExpr(compoundMatch[3], env));
                env.set(varName, op === '+=' ? currentVal + rhs : currentVal - rhs);
                i += 1;
                continue;
            }

            // Simple assignment (avoid ==)
            const assignMatch = /^([A-Za-z_][A-Za-z0-9_]*)\s*=(?!=)\s*(.+)$/.exec(text);
            if (assignMatch) {
                env.set(assignMatch[1], evalExpr(assignMatch[2], env));
                i += 1;
                continue;
            }

            // Standalone function call
            evalExpr(text, env);
            i += 1;
        }

        return null;
    }

    execBlock(rawLines, new Map<string, PyVal>());

    return output.length > 0 ? output : null;
}
