import { useMemo } from 'react';
import type { ExpressionFormat, ExpressionOptions } from './constants';
import type { Element } from './element';
import { parseExpression } from './utilities';

export interface UseExpressionResult {
    /** Parsed element tree (root) */
    root: Element;
    /** Formatted output, or null if formatting threw */
    output: string | null;
    status: 'Valid' | 'Invalid';
    statusMessage: string | null;
    /** Error thrown while formatting (e.g. an invalid referenced output definition) */
    error: string | null;
}

/**
 * Parse an expression and format it for a target. Pure computation — safe to use
 * during SSR in TanStack Start and memoized on the inputs.
 */
export function useExpression(
    expression: string,
    format: ExpressionFormat | null,
    opts: { options?: ExpressionOptions; parseType?: string } = {},
): UseExpressionResult {
    const defaultTable = opts.options?.defaultTable ?? null;
    const parseType = opts.parseType ?? format ?? '';

    return useMemo( () => {
        const root = parseExpression( expression, defaultTable ? { defaultTable } : null, parseType );
        let output: string | null = null;
        let error: string | null = null;
        try {
            output = root.formatExpression( format );
        } catch ( e ) {
            error = e instanceof Error ? e.message : String( e );
        }
        return { root, output, status: root.status, statusMessage: root.statusMessage, error };
    }, [ expression, format, defaultTable, parseType ] );
}
