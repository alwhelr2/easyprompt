/** Parsing and formatting helpers (port of Utilities.cs). */
import {
    MATH_OPERATORS,
    MISC_TYPES,
    OPERATOR_PRIORITY,
    RIGHT_ASSOCIATIVE_OPERATORS,
    VALID_TYPES,
    VALUE_TYPES,
    type ExpressionFormat,
    type ExpressionOptions,
} from './constants';
import { Element } from './element';

// ---------------------------------------------------------------------------
// Regexes (identical patterns to the C# versions)
// ---------------------------------------------------------------------------
const PARSE_NAME_REGEX = /^(?<content>[a-zA-Z0-9_.]*[a-zA-Z_][a-zA-Z0-9_.]*)/s;
const PARSE_XSLT_FUNCTION_REGEX = /^(?<content>[a-zA-Z0-9_.]*[a-zA-Z_-][a-zA-Z0-9_.]*)/s;
const PARSE_NUMBER_REGEX = /^(?<content>-?\d*\.?\d+)/s;
const PARSE_DOUBLE_QUOTED_REGEX = /^(?:"(?<content>(?:\\"|\\'|\\\\|[^"\\])*)")/s;
const PARSE_SINGLE_QUOTED_REGEX = /^(?:'(?<content>(?:\\"|\\'|\\\\|[^'\\])*)')/s;
const STRING_ESCAPE_REGEX = /([\\"'])/gs;
const STRING_UNESCAPE_REGEX = /\\([\\"'])/gs;

// ---------------------------------------------------------------------------
// List helpers
// ---------------------------------------------------------------------------

/** Add item to list if it does not already exist. Returns true if added. */
export function distinctAddToList< T >( list: T[], itemToAdd: T ): boolean {
    if ( !list.some( ( item ) => item === itemToAdd ) ) {
        list.push( itemToAdd );
        return true;
    }
    return false;
}

/** Add a list of items to another list, ignoring items that already exist there. */
export function distinctAddAllToList< T >( list: T[], itemsToAdd: readonly T[] ): void {
    for ( const item of itemsToAdd ) distinctAddToList( list, item );
}

// ---------------------------------------------------------------------------
// String helpers
// ---------------------------------------------------------------------------

export function escapeString( str: string ): string {
    return str.replace( STRING_ESCAPE_REGEX, '\\$1' );
}

export function unescapeString( str: string ): string {
    return str.replace( STRING_UNESCAPE_REGEX, '$1' );
}

/**
 * Repeatedly concatenate a string. If maxLength is given the result is trimmed to it;
 * if repeatCount is null the string is repeated until maxLength is reached.
 */
export function repeatString(
    str: string,
    repeatCount?: number | null,
    maxLength?: number | null,
): string {
    let result = '';
    if ( str.length === 0 ) str = ' ';
    const targetCount = repeatCount ?? -1;
    let targetLength = maxLength ?? -1;
    if ( targetCount < 0 && targetLength < 0 ) return str;
    if ( targetLength < 0 ) targetLength = str.length * targetCount;
    while ( result.length < targetLength ) result += str;
    return result.slice( 0, targetLength );
}

// ---------------------------------------------------------------------------
// Type checks
// ---------------------------------------------------------------------------

export function isMathOperator( op: string ): boolean {
    return MATH_OPERATORS.includes( op );
}
export function isType( type: string ): boolean {
    return isValidType( type ) || isMiscType( type );
}
export function isMiscType( type: string ): boolean {
    return MISC_TYPES.includes( type );
}
export function isValidType( type: string ): boolean {
    return VALID_TYPES.includes( type );
}
export function isValueType( type: string ): boolean {
    return VALUE_TYPES.includes( type );
}

// ---------------------------------------------------------------------------
// Public parse / format entry points
// ---------------------------------------------------------------------------

/** Convert a default expression string to an expression of a different format. */
export function formatExpression( expression: string, format?: ExpressionFormat | null ): string {
    return parseExpression( expression ).formatExpression( format );
}

/** Parse an expression string into an Element tree. */
export function parseExpression(
    expression: string,
    options?: ExpressionOptions | null,
    expressionType: string = '',
): Element {
    const exprElem = options == null ? new Element() : new Element( null, null, null, options );
    exprElem.loadString( expression, expressionType );
    return exprElem;
}

// ---------------------------------------------------------------------------
// Internal parser
// ---------------------------------------------------------------------------

export interface ParseResult {
    element: Element | null;
    remainder: string;
}

interface TypeMatch {
    type: string;
    content: string;
    remainder: string;
}

function typeRegexMatch(
    exprStr: string,
    type: string,
    typeRegex: RegExp,
    remainderPrefix: string | null = null,
): TypeMatch {
    let remainder = exprStr;
    const match = typeRegex.exec( remainder );
    const content = match?.groups?.content ?? '';
    const matchValue = match?.[ 0 ] ?? '';
    // strings can be empty and should be allowed as output if the length = 0.
    if ( ( content.length > 0 || type === 'String' ) && matchValue.length > 0 && exprStr.startsWith( matchValue ) ) {
        remainder = exprStr.substring( matchValue.length );
        if ( remainderPrefix !== null && remainder.trim().startsWith( remainderPrefix ) ) {
            remainder = remainder.trim().substring( remainderPrefix.length );
        }
        return { type, content, remainder };
    }
    return { type: 'Error', content, remainder };
}

/** Parse one element from the start of an expression string. Returns null element if nothing to parse. */
export function parseExpressionString(
    input: string,
    expressionType: string | null | undefined,
): ParseResult {
    let exprStr = input.trimStart();
    let mathOp = '';
    if ( exprStr.length > 0 && isMathOperator( exprStr[ 0 ] ) ) {
        mathOp = exprStr[ 0 ];
        exprStr = exprStr.substring( 1 ).trimStart();
    }
    let remainder = exprStr;
    if ( exprStr.length === 0 || exprStr[ 0 ] === ')' ) {
        return { element: null, remainder };
    }

    const isXslt = expressionType?.toLowerCase() === 'xslt';
    const nameRegex = isXslt ? PARSE_XSLT_FUNCTION_REGEX : PARSE_NAME_REGEX;

    let parsedType = 'Expression';
    let parsedValue = '';
    let message: string | null = null;
    let parsedElement: Element | null = null;
    let parsedChilds: Element[] | null = [];

    /** Parse a delimited list of expressions inside parentheses. childs = null on failure. */
    const childsInParentheses = (
        exprSubStr: string,
        separator: string | null,
    ): { childs: Element[] | null; remainder: string } => {
        const childs: Element[] = [];
        let child: Element | null;
        let next = exprSubStr;
        do {
            const r = parseExpressionString( next.substring( 1 ).trimStart(), expressionType );
            child = r.element;
            if ( child !== null ) {
                childs.push( child );
                next = r.remainder.trimStart();
            }
        } while ( separator !== null && child !== null && next.length > 0 && next.startsWith( separator ) );
        if ( next[ 0 ] === ')' ) {
            return { childs, remainder: next.substring( 1 ) };
        }
        return { childs: null, remainder: next };
    };

    const applyMatch = ( m: TypeMatch ) => {
        parsedType = m.type;
        parsedValue = m.content;
        remainder = m.remainder;
    };

    const setParenError = () => {
        parsedType = 'Error';
        parsedValue = remainder;
        message = '")" expected';
    };

    switch ( exprStr[ 0 ] ) {
        case '(': {
            const r = childsInParentheses( exprStr, null );
            parsedChilds = r.childs;
            remainder = r.remainder;
            parsedValue = '';
            if ( parsedChilds === null ) setParenError();
            break;
        }
        case "'":
            applyMatch( typeRegexMatch( exprStr, 'String', PARSE_SINGLE_QUOTED_REGEX ) );
            break;
        case '"':
            applyMatch( typeRegexMatch( exprStr, 'String', PARSE_DOUBLE_QUOTED_REGEX ) );
            break;
        case '{':
            applyMatch( typeRegexMatch( exprStr.substring( 1 ), 'Variable', nameRegex, '}' ) );
            break;
        case '$':
            applyMatch( typeRegexMatch( exprStr.substring( 1 ), 'Output', nameRegex ) );
            if ( parsedType === 'Output' && remainder.startsWith( '(' ) ) {
                const r = childsInParentheses( remainder, null );
                parsedChilds = r.childs;
                remainder = r.remainder;
                if ( parsedChilds === null ) setParenError();
            }
            break;
        default:
            applyMatch( typeRegexMatch( exprStr, 'Number', PARSE_NUMBER_REGEX ) );
            if ( parsedType !== 'Number' ) {
                applyMatch( typeRegexMatch( exprStr, 'Variable', nameRegex ) );
                if ( parsedType === 'Variable' && remainder.startsWith( '(' ) ) {
                    parsedType = 'Function';
                    const r = childsInParentheses( remainder, ',' );
                    parsedChilds = r.childs;
                    remainder = r.remainder;
                    if ( parsedChilds === null ) setParenError();
                }
            }
            break;
    }

    if ( parsedType === 'String' ) parsedValue = unescapeString( parsedValue );

    parsedElement = new Element( parsedType, parsedValue, parsedChilds );

    // Gather a chain of math operations following this value (a + b * c ...)
    if ( mathOp === '' && parsedType !== 'Error' ) {
        let remainderTrimmed = remainder.trimStart();
        let firstRemainderChar = remainderTrimmed.length > 0 ? remainderTrimmed[ 0 ] : '';
        if ( isMathOperator( firstRemainderChar ) ) {
            parsedElement = new Element( 'Math', '=', parsedElement );
            while ( isMathOperator( firstRemainderChar ) ) {
                const r = parseExpressionString( remainderTrimmed, expressionType );
                remainder = r.remainder;
                let mathValueElement = r.element;
                if ( mathValueElement === null ) {
                    mathValueElement = new Element( 'Error', remainder );
                    mathValueElement.setInvalid( 'Unable to parse next math operation' );
                }
                parsedElement.addChild( mathValueElement );
                if ( mathValueElement.type === 'Error' ) break;
                remainderTrimmed = remainder.trimStart();
                firstRemainderChar = remainderTrimmed.length > 0 ? remainderTrimmed[ 0 ] : '';
            }
        }
    }

    if ( parsedType === 'Error' ) parsedElement.setInvalid( message );

    return {
        element: mathOp !== '' ? new Element( 'Math', mathOp, parsedElement ) : parsedElement,
        remainder,
    };
}

// ---------------------------------------------------------------------------
// Output definition validation
// ---------------------------------------------------------------------------

export function validateOutputDefinition( outputDefinition: Element ): {
    valid: boolean;
    message: string | null;
} {
    const check = ( refPath: string[], refName: string ): { valid: boolean; message: string | null } => {
        const fullPath = [ ...refPath, refName ];
        if ( refPath.includes( refName ) ) {
            return { valid: false, message: `Recursive output reference found (${ fullPath.join( ' => ' ) })` };
        }
        const childRefs = outputDefinition.getOutputDefinition( refName )?.outputReferences ?? [];
        for ( const childRefName of childRefs ) {
            const r = check( fullPath, childRefName );
            if ( !r.valid ) return r;
        }
        return { valid: true, message: null };
    };
    return check( [], outputDefinition.name );
}

// ---------------------------------------------------------------------------
// PostgreSQL number formatting
// ---------------------------------------------------------------------------

/**
 * Translate a .NET standard numeric format string to a PostgreSQL TO_CHAR pattern.
 * N = with thousands separators, F = without; the digit count is the number of decimals (default 2).
 * e.g. 'N2' -> 'FM999,999,999,990.00', 'N0' -> 'FM999,999,999,990', 'F3' -> 'FM999999999990.000'.
 * Returns null when the format is not one of these, so it can be passed through unchanged.
 */
export function toPostgresNumberPattern( dotNetFormat: string ): string | null {
    const match = /^([NnFf])(\d{0,2})$/.exec( dotNetFormat.trim() );
    if ( match === null ) return null;
    const decimals = match[ 2 ] === '' ? 2 : Number( match[ 2 ] );
    const integerPart = match[ 1 ].toUpperCase() === 'N' ? '999,999,999,990' : '999999999990';
    return `FM${ integerPart }${ decimals > 0 ? `.${ '0'.repeat( decimals ) }` : '' }`;
}

// ---------------------------------------------------------------------------
// Values → string (handles operator precedence/associativity)
// ---------------------------------------------------------------------------

/** Copy of a list with any trailing blank expressions removed */
export function rTrimValues( values: readonly ( Element | null )[] ): ( Element | null )[] {
    const trimmed: ( Element | null )[] = [];
    for ( let i = values.length - 1; i >= 0; i-- ) {
        const value = values[ i ];
        if ( trimmed.length > 0 || value === null || !value.isBlankExpression ) trimmed.push( value );
    }
    return trimmed.reverse();
}

/**
 * Convert a list of elements to a delimited string in a given format.
 * If separator is null, results are concatenated.
 */
export function valuesToString(
    format: ExpressionFormat | null | undefined,
    values: readonly ( Element | null )[],
    separator: string | null = null,
): string {
    const getElementValue = ( elem: Element | null ): string => elem?.formatExpression( format ) ?? 'NULL';

    const valueList = rTrimValues( values );
    if ( valueList.length === 0 ) return '';
    if ( valueList.length === 1 ) return getElementValue( valueList[ 0 ] );

    // Convert each element to a string and group them by consecutive use of the same separator
    let separatorValues: string[] = [ '' ];
    const separatorValuesList: string[][] = [ separatorValues ];
    for ( let i = 0; i < valueList.length; i++ ) {
        const thisVal = valueList[ i ];
        const value = getElementValue( thisVal );
        if ( i > 0 ) {
            let separatorStr = separator ?? '';
            if ( thisVal?.type === 'Math' && isMathOperator( thisVal.name ) ) separatorStr = thisVal.name;
            if ( separatorValues[ 0 ].trim() !== separatorStr.trim() ) {
                separatorValues = [ separatorStr ];
                separatorValuesList.push( separatorValues );
            }
        }
        separatorValues.push( value );
    }

    const translateSeparator = ( value1: string, value2: string, op: string ): string => {
        if ( !isMathOperator( op ) ) return `${ value1 }${ op }${ value2 }`;
        const fmt = format?.toLowerCase();
        switch ( op ) {
            case '/':
                if ( fmt === 'xslt' ) op = 'div';
                break;
            case '^':
                // PostgreSQL has a native ^, but it is left-associative, so POWER() keeps 2^3^2 = 2^(3^2)
                if ( fmt === 'mssql' || fmt === 'oracle' || fmt === 'postgresql' ) return `POWER(${ value1 },${ value2 })`;
                if ( fmt === 'iseries' ) op = '**';
                break;
            case '%':
                if ( fmt === 'oracle' ) return `MOD(${ value1 },${ value2 })`;
                break;
        }
        return `${ value1 } ${ op } ${ value2 }`;
    };

    const processSeparator = ( separatorsToProcess: readonly string[] | null ) => {
        let i = 1;
        while ( i < separatorValuesList.length ) {
            const group = separatorValuesList[ i ];
            const thisSeparator = group[ 0 ];
            if ( separatorsToProcess === null || separatorsToProcess.includes( thisSeparator ) ) {
                const prevGroup = separatorValuesList[ i - 1 ];
                let processedStr: string;
                if ( RIGHT_ASSOCIATIVE_OPERATORS.includes( thisSeparator ) ) {
                    processedStr = group[ group.length - 1 ];
                    for ( let valIdx = group.length - 2; valIdx >= 0; valIdx-- ) {
                        const val = valIdx > 0 ? group[ valIdx ] : prevGroup[ prevGroup.length - 1 ];
                        processedStr = translateSeparator( val, processedStr, thisSeparator );
                    }
                } else {
                    processedStr = prevGroup[ prevGroup.length - 1 ];
                    for ( let valIdx = 1; valIdx < group.length; valIdx++ ) {
                        processedStr = translateSeparator( processedStr, group[ valIdx ], thisSeparator );
                    }
                }
                prevGroup[ prevGroup.length - 1 ] = processedStr;
                separatorValuesList.splice( i, 1 );
            } else {
                i++;
            }
        }
    };

    for ( const priorityLevelOps of OPERATOR_PRIORITY ) processSeparator( priorityLevelOps );
    processSeparator( null );
    return separatorValuesList[ 0 ][ 1 ];
}
