/**
 * TanStack Start server functions for the expression builder.
 * Imports the core modules directly (not ./index) so React never enters the server bundle.
 */
import { createServerFn } from '@tanstack/react-start';
import type { ExpressionFormat, XsltInputs } from './constants';
import type { Element } from './element';
import { parseExpression } from './utilities';

// ---------------------------------------------------------------------------
// Serializable result shapes (Element has parent/root cycles, so it is never returned directly)
// ---------------------------------------------------------------------------

export interface ExpressionNode {
    type: string;
    name: string;
    value: string;
    status: 'Valid' | 'Invalid';
    statusMessage: string | null;
    isOutputDef: boolean;
    children: ExpressionNode[];
}

export interface ConvertExpressionResult {
    output: string | null;
    status: 'Valid' | 'Invalid';
    statusMessage: string | null;
    /** Error thrown while formatting, e.g. an invalid referenced output definition */
    error: string | null;
    /** Present only when includeTree was requested */
    tree?: ExpressionNode;
}

export interface ConvertExpressionInput {
    expression: string;
    /** Target format; null/omitted = default expression syntax */
    format?: ExpressionFormat | null;
    defaultTable?: string | null;
    /** Expression type used while parsing; defaults to format (only 'xslt' changes parsing) */
    parseType?: string | null;
    includeTree?: boolean;
}

export interface ConvertExpressionManyInput extends Omit< ConvertExpressionInput, 'format' > {
    formats: ( ExpressionFormat | null )[];
}

export interface GenerateXsltInput {
    expression: string;
    inputs?: XsltInputs | null;
}

// ---------------------------------------------------------------------------
// Validation (no external schema library)
// ---------------------------------------------------------------------------

const MAX_EXPRESSION_LENGTH = 100_000;
const KNOWN_FORMATS = [ 'mssql', 'oracle', 'iseries', 'postgresql', 'xslt' ];

function asObject( input: unknown ): Record< string, unknown > {
    if ( typeof input !== 'object' || input === null || Array.isArray( input ) ) {
        throw new Error( 'Expected an object' );
    }
    return input as Record< string, unknown >;
}

function expectExpression( value: unknown ): string {
    if ( typeof value !== 'string' ) throw new Error( '"expression" must be a string' );
    if ( value.length > MAX_EXPRESSION_LENGTH ) {
        throw new Error( `"expression" exceeds ${ MAX_EXPRESSION_LENGTH } characters` );
    }
    return value;
}

function optionalString( value: unknown, field: string ): string | null {
    if ( value == null ) return null;
    if ( typeof value !== 'string' ) throw new Error( `"${ field }" must be a string` );
    return value;
}

function optionalFormat( value: unknown, field = 'format' ): ExpressionFormat | null {
    const format = optionalString( value, field );
    if ( format === null || format === '' ) return null;
    if ( !KNOWN_FORMATS.includes( format.toLowerCase() ) ) {
        throw new Error( `"${ field }" must be one of: ${ KNOWN_FORMATS.join( ', ' ) }` );
    }
    return format;
}

export function validateConvertInput( input: unknown ): ConvertExpressionInput {
    const o = asObject( input );
    return {
        expression: expectExpression( o.expression ),
        format: optionalFormat( o.format ),
        defaultTable: optionalString( o.defaultTable, 'defaultTable' ),
        parseType: optionalString( o.parseType, 'parseType' ),
        includeTree: o.includeTree === true,
    };
}

function validateConvertManyInput( input: unknown ): ConvertExpressionManyInput {
    const o = asObject( input );
    if ( !Array.isArray( o.formats ) || o.formats.length === 0 ) {
        throw new Error( '"formats" must be a non-empty array' );
    }
    const { format: _ignored, ...rest } = validateConvertInput( o );
    return { ...rest, formats: o.formats.map( ( f, i ) => optionalFormat( f, `formats[${ i }]` ) ) };
}

function validateXsltInput( input: unknown ): GenerateXsltInput {
    const o = asObject( input );
    let inputs: XsltInputs | null = null;
    if ( o.inputs != null ) {
        const raw = asObject( o.inputs );
        inputs = {};
        for ( const [ key, info ] of Object.entries( raw ) ) {
            if ( info == null ) {
                inputs[ key ] = null;
                continue;
            }
            const entries = Object.entries( asObject( info ) );
            if ( entries.some( ( [ , v ] ) => typeof v !== 'string' ) ) {
                throw new Error( `"inputs.${ key }" values must be strings` );
            }
            inputs[ key ] = Object.fromEntries( entries ) as Record< string, string >;
        }
    }
    return { expression: expectExpression( o.expression ), inputs };
}

// ---------------------------------------------------------------------------
// Pure helpers (also usable outside server functions, e.g. in tests)
// ---------------------------------------------------------------------------

export function toExpressionNode( element: Element ): ExpressionNode {
    return {
        type: element.type,
        name: element.name,
        value: element.value,
        status: element.status,
        statusMessage: element.statusMessage,
        isOutputDef: element.isOutputDef,
        children: element.values.map( toExpressionNode ),
    };
}

function parse( input: Omit< ConvertExpressionInput, 'format' >, format: ExpressionFormat | null ): Element {
    const options = input.defaultTable ? { defaultTable: input.defaultTable } : null;
    return parseExpression( input.expression, options, input.parseType ?? format ?? '' );
}

function format( root: Element, target: ExpressionFormat | null ): Pick< ConvertExpressionResult, 'output' | 'error' > {
    try {
        return { output: root.formatExpression( target ), error: null };
    } catch ( e ) {
        return { output: null, error: e instanceof Error ? e.message : String( e ) };
    }
}

export function convertExpression( input: ConvertExpressionInput ): ConvertExpressionResult {
    const target = input.format ?? null;
    const root = parse( input, target );
    return {
        ...format( root, target ),
        status: root.status,
        statusMessage: root.statusMessage,
        ...( input.includeTree ? { tree: toExpressionNode( root ) } : {} ),
    };
}

// ---------------------------------------------------------------------------
// Server functions
// ---------------------------------------------------------------------------

/**
 * Parse an expression and format it for one target.
 * Usage: await convertExpressionFn({ data: { expression, format: 'mssql' } })
 */
export const convertExpressionFn = createServerFn( { method: 'POST' } )
    .validator( validateConvertInput )
    .handler( async ( { data } ): Promise< ConvertExpressionResult > => convertExpression( data ) );

/**
 * Format one expression for several targets in a single round trip.
 * Returns results in the same order as `formats` (null = default expression syntax).
 */
export const convertExpressionManyFn = createServerFn( { method: 'POST' } )
    .validator( validateConvertManyInput )
    .handler( async ( { data } ): Promise< { format: string | null; result: ConvertExpressionResult }[] > =>
        data.formats.map( ( f ) => ( { format: f, result: convertExpression( { ...data, format: f } ) } ) ),
    );

/**
 * Generate XSLT (<xsl:variable> per output definition plus the main <xsl:value-of>).
 * Parses with the XSLT name rules so names like `XSLT.substring-before` are accepted.
 */
export const generateXsltFn = createServerFn( { method: 'POST' } )
    .validator( validateXsltInput )
    .handler( async ( { data } ) => {
        const root = parseExpression( data.expression, null, 'xslt' );
        try {
            return {
                xslt: root.generateXSLT( data.inputs ?? null ),
                status: root.status,
                statusMessage: root.statusMessage,
                error: null as string | null,
            };
        } catch ( e ) {
            return {
                xslt: null as string | null,
                status: root.status,
                statusMessage: root.statusMessage,
                error: e instanceof Error ? e.message : String( e ),
            };
        }
    } );
