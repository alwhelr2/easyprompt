/** Constants used by the expression builder (port of Constants.cs). */

/** Maximum number of expression string characters to display in a message when a parsing error occurs */
export const ERROR_EXPRESSION_LENGTH = 50;

/** Supported math operators */
export const MATH_OPERATORS: readonly string[] = [ '/', '*', '-', '+', '%', '^' ];

/** Operator lists in order of priority (highest first) */
export const OPERATOR_PRIORITY: readonly ( readonly string[] )[] = [
    [ '^' ],
    [ '*', '/', '%' ],
    [ '+', '-' ],
];

/** Operators that associate right-to-left */
export const RIGHT_ASSOCIATIVE_OPERATORS: readonly string[] = [ '^' ];

/** Supported but invalid expression types */
export const MISC_TYPES: readonly string[] = [ 'Remainder', 'Error' ];

/** Simple value expression types */
export const VALUE_TYPES: readonly string[] = [ 'String', 'Number', 'Variable' ];

/** Valid expression types */
export const VALID_TYPES: readonly string[] = [
    ...VALUE_TYPES,
    'Output',
    'Function',
    'Array',
    'Math',
    'Expression',
];

/** Element types the parser can produce */
export type ElementType =
    | 'String'
    | 'Number'
    | 'Variable'
    | 'Output'
    | 'Function'
    | 'Array'
    | 'Math'
    | 'Expression'
    | 'Remainder'
    | 'Error';

/** Output formats understood by formatExpression. null/undefined = default expression syntax. */
export type ExpressionFormat = 'mssql' | 'oracle' | 'iseries' | 'postgresql' | 'xslt' | ( string & {} );

/** Additional optional options (Constants.Options in C#) */
export interface ExpressionOptions {
    /** Table name prefixed to un-qualified variables in SQL formats */
    defaultTable?: string | null;
}

/** Variable input data for XSLT generation */
export type XsltInputs = Record< string, Record< string, string > | null | undefined >;
