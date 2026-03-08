/**
 * Lightweight formula parser for spreadsheet formulas.
 *
 * Supports:
 * - Cell references: A1, B2, etc.
 * - Arithmetic: +, -, *, /
 * - Functions: SUM(range), AVERAGE(range), MIN(range), MAX(range), COUNT(range)
 * - Parentheses for grouping
 * - Nested formulas
 *
 * Architecture: Tokenizer → Parser (recursive descent) → Evaluator
 */

import type { CellMap } from "@/types";
import { expandRange } from "@/utils/cellUtils";

// ── Token Types ───────────────────────────────────────────────

type TokenType =
    | "NUMBER"
    | "CELL_REF"
    | "RANGE"
    | "FUNCTION"
    | "OPERATOR"
    | "LPAREN"
    | "RPAREN"
    | "COMMA"
    | "STRING";

interface Token {
    type: TokenType;
    value: string;
}

// ── Tokenizer ─────────────────────────────────────────────────

const CELL_REF_REGEX = /^[A-Z]{1,3}\d{1,5}$/;
const RANGE_REGEX = /^[A-Z]{1,3}\d{1,5}:[A-Z]{1,3}\d{1,5}$/;
const FUNCTION_NAMES = ["SUM", "AVERAGE", "MIN", "MAX", "COUNT", "AVG"];

function tokenize(formula: string): Token[] {
    const tokens: Token[] = [];
    let i = 0;
    const input = formula.trim();

    while (i < input.length) {
        const ch = input[i];

        // Skip whitespace
        if (ch === " " || ch === "\t") {
            i++;
            continue;
        }

        // Operators
        if ("+-*/".includes(ch)) {
            tokens.push({ type: "OPERATOR", value: ch });
            i++;
            continue;
        }

        // Parentheses
        if (ch === "(") {
            tokens.push({ type: "LPAREN", value: "(" });
            i++;
            continue;
        }
        if (ch === ")") {
            tokens.push({ type: "RPAREN", value: ")" });
            i++;
            continue;
        }

        // Comma
        if (ch === ",") {
            tokens.push({ type: "COMMA", value: "," });
            i++;
            continue;
        }

        // Numbers (including decimals)
        if (/\d/.test(ch) || (ch === "." && i + 1 < input.length && /\d/.test(input[i + 1]))) {
            let num = "";
            while (i < input.length && (/\d/.test(input[i]) || input[i] === ".")) {
                num += input[i];
                i++;
            }
            tokens.push({ type: "NUMBER", value: num });
            continue;
        }

        // Letters — could be a function name, cell ref, or range
        if (/[A-Za-z]/.test(ch)) {
            let word = "";
            const start = i;
            while (i < input.length && /[A-Za-z0-9]/.test(input[i])) {
                word += input[i];
                i++;
            }

            const upper = word.toUpperCase();

            // Check for range (A1:B2)
            if (i < input.length && input[i] === ":") {
                let rangeEnd = "";
                i++; // skip ":"
                while (i < input.length && /[A-Za-z0-9]/.test(input[i])) {
                    rangeEnd += input[i];
                    i++;
                }
                const fullRange = `${upper}:${rangeEnd.toUpperCase()}`;
                if (RANGE_REGEX.test(fullRange)) {
                    tokens.push({ type: "RANGE", value: fullRange });
                    continue;
                }
                // Not a valid range, treat as cell ref + error
                i = start + word.length;
            }

            // Check for function
            if (FUNCTION_NAMES.includes(upper) && i < input.length && input[i] === "(") {
                tokens.push({ type: "FUNCTION", value: upper });
                continue;
            }

            // Check for cell reference
            if (CELL_REF_REGEX.test(upper)) {
                tokens.push({ type: "CELL_REF", value: upper });
                continue;
            }

            // Unknown string
            tokens.push({ type: "STRING", value: word });
            continue;
        }

        // Skip unknown character
        i++;
    }

    return tokens;
}

// ── Recursive Descent Parser & Evaluator ──────────────────────

class FormulaEvaluator {
    private tokens: Token[];
    private pos: number;
    private cells: CellMap;
    private visited: Set<string>; // circular reference detection

    constructor(tokens: Token[], cells: CellMap, visited: Set<string>) {
        this.tokens = tokens;
        this.pos = 0;
        this.cells = cells;
        this.visited = visited;
    }

    private peek(): Token | undefined {
        return this.tokens[this.pos];
    }

    private consume(): Token {
        const token = this.tokens[this.pos];
        this.pos++;
        return token;
    }

    /**
     * expression = term (('+' | '-') term)*
     */
    parseExpression(): number {
        let result = this.parseTerm();
        while (this.peek()?.type === "OPERATOR" && (this.peek()?.value === "+" || this.peek()?.value === "-")) {
            const op = this.consume().value;
            const right = this.parseTerm();
            result = op === "+" ? result + right : result - right;
        }
        return result;
    }

    /**
     * term = factor (('*' | '/') factor)*
     */
    private parseTerm(): number {
        let result = this.parseFactor();
        while (this.peek()?.type === "OPERATOR" && (this.peek()?.value === "*" || this.peek()?.value === "/")) {
            const op = this.consume().value;
            const right = this.parseFactor();
            if (op === "*") result *= right;
            else {
                if (right === 0) throw new Error("#DIV/0!");
                result /= right;
            }
        }
        return result;
    }

    /**
     * factor = NUMBER | CELL_REF | FUNCTION '(' args ')' | '(' expression ')' | unary
     */
    private parseFactor(): number {
        const token = this.peek();
        if (!token) throw new Error("#ERROR!");

        // Unary minus
        if (token.type === "OPERATOR" && token.value === "-") {
            this.consume();
            return -this.parseFactor();
        }

        // Unary plus
        if (token.type === "OPERATOR" && token.value === "+") {
            this.consume();
            return this.parseFactor();
        }

        // Number literal
        if (token.type === "NUMBER") {
            this.consume();
            return parseFloat(token.value);
        }

        // Cell reference
        if (token.type === "CELL_REF") {
            this.consume();
            return this.resolveCellValue(token.value);
        }

        // Function call
        if (token.type === "FUNCTION") {
            return this.parseFunction();
        }

        // Parenthesized expression
        if (token.type === "LPAREN") {
            this.consume();
            const result = this.parseExpression();
            if (this.peek()?.type === "RPAREN") this.consume();
            return result;
        }

        throw new Error("#ERROR!");
    }

    /**
     * Parse function calls: SUM(A1:A5), AVERAGE(A1:A5), etc.
     */
    private parseFunction(): number {
        const funcToken = this.consume(); // FUNCTION token
        const funcName = funcToken.value;

        if (this.peek()?.type !== "LPAREN") throw new Error("#ERROR!");
        this.consume(); // (

        const values = this.collectFunctionArgs();

        if (this.peek()?.type === "RPAREN") this.consume(); // )

        switch (funcName) {
            case "SUM":
                return values.reduce((sum, v) => sum + v, 0);
            case "AVERAGE":
            case "AVG":
                if (values.length === 0) throw new Error("#DIV/0!");
                return values.reduce((sum, v) => sum + v, 0) / values.length;
            case "MIN":
                if (values.length === 0) return 0;
                return Math.min(...values);
            case "MAX":
                if (values.length === 0) return 0;
                return Math.max(...values);
            case "COUNT":
                return values.length;
            default:
                throw new Error(`#NAME? ${funcName}`);
        }
    }

    /**
     * Collect function arguments — supports ranges, cell refs, and expressions.
     */
    private collectFunctionArgs(): number[] {
        const values: number[] = [];

        while (this.peek() && this.peek()?.type !== "RPAREN") {
            const token = this.peek();

            if (token?.type === "RANGE") {
                this.consume();
                const cellIds = expandRange(token.value);
                for (const id of cellIds) {
                    values.push(this.resolveCellValue(id));
                }
            } else if (token?.type === "COMMA") {
                this.consume();
            } else {
                values.push(this.parseExpression());
            }
        }

        return values;
    }

    /**
     * Resolve a cell reference to its numeric value.
     * Recursively evaluates formulas in referenced cells.
     */
    private resolveCellValue(cellId: string): number {
        if (this.visited.has(cellId)) {
            throw new Error("#REF! Circular");
        }

        const cell = this.cells[cellId];
        if (!cell || cell.raw === "") return 0;

        // If the cell itself contains a formula, evaluate it
        if (cell.raw.startsWith("=")) {
            return evaluateFormula(cell.raw, this.cells, new Set([...this.visited, cellId]));
        }

        const num = parseFloat(cell.computed || cell.raw);
        return isNaN(num) ? 0 : num;
    }
}

// ── Public API ────────────────────────────────────────────────

/**
 * Evaluate a formula string and return its numeric result.
 * Formulas start with "=".
 */
export function evaluateFormula(
    formula: string,
    cells: CellMap,
    visited: Set<string> = new Set()
): number {
    // Strip leading "="
    const expression = formula.startsWith("=") ? formula.slice(1) : formula;
    const tokens = tokenize(expression);
    const evaluator = new FormulaEvaluator(tokens, cells, visited);
    return evaluator.parseExpression();
}

/**
 * Compute the display value of a cell.
 * If the raw value is a formula, evaluate it; otherwise return as-is.
 */
export function computeCellValue(raw: string, cells: CellMap): string {
    if (!raw) return "";
    if (!raw.startsWith("=")) return raw;

    try {
        const result = evaluateFormula(raw, cells);
        // Format: remove trailing zeros for clean display
        if (Number.isInteger(result)) return result.toString();
        return parseFloat(result.toFixed(10)).toString();
    } catch (error: unknown) {
        if (error instanceof Error) return error.message;
        return "#ERROR!";
    }
}
