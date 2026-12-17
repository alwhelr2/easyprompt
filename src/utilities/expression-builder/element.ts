/** Expression element (port of Element.cs). */
import {
    ERROR_EXPRESSION_LENGTH,
    type ExpressionFormat,
    type ExpressionOptions,
    type XsltInputs,
} from './constants';
import {
    distinctAddAllToList,
    distinctAddToList,
    escapeString,
    isMathOperator,
    isType,
    isValidType,
    isValueType,
    parseExpressionString,
    rTrimValues,
    toPostgresNumberPattern,
    validateOutputDefinition,
    valuesToString,
} from './utilities';

export class Element {
    /** Type of expression value this element contains */
    private _type: string | null = null;
    /** Value or name of this element */
    private _value: string | null = null;
    /** Top-most element this element descends from */
    private _root: Element | null = null;
    /** Element that has this element as one of its childs */
    private _parent: Element | null = null;
    /** Child elements */
    private _values: Element[] | null = null;
    /** Cached validity flag */
    private _isValid: boolean | null = null;
    /** Status message */
    private _message: string | null = null;
    /** Cache of previously generated formatted strings, keyed by format */
    private readonly _formattedStrings = new Map< string, string >();
    /** Additional optional options */
    private _options: ExpressionOptions | null = null;
    /** Variable input data for XSLT generation */
    private _inputs: XsltInputs | null = null;

    constructor(
        type?: string | null,
        value?: string | null,
        childs?: Element | Element[] | null,
        options?: ExpressionOptions | null,
    ) {
        if ( type != null ) this._type = type;
        if ( value != null ) this.value = value;
        if ( childs != null ) this.addChilds( Array.isArray( childs ) ? childs : [ childs ] );
        if ( options != null ) this.options = options;
    }

    // -------------------------------------------------------------------------
    // Properties
    // -------------------------------------------------------------------------

    /** Contents of this element as a default expression string */
    get expression(): string {
        const exprStr = this.formatExpression( null );
        if ( this.type === 'Expression' && this.status === 'Valid' ) this._value = exprStr;
        return exprStr;
    }

    get isBlank(): boolean {
        return this.isBlankExpression || this.isBlankValue;
    }

    /** Expression with no child elements */
    get isBlankExpression(): boolean {
        return this.type === 'Expression' && ( this._values?.length ?? 0 ) === 0;
    }

    /** Blank or default value */
    get isBlankValue(): boolean {
        return ( this.isValue && this._value === '' ) || ( this.type === 'Number' && this._value === '0' );
    }

    /** Math operation containing a single value */
    get isMathValue(): boolean {
        return (
            this.type === 'Math' &&
            isMathOperator( this._value ?? '' ) &&
            this._values?.length === 1 &&
            this._values[ 0 ].isSingleValue
        );
    }

    /** Definition of an output expression ($Name(...) directly under root) */
    get isOutputDef(): boolean {
        return this.type === 'Output' && ( this.parent?.isRoot ?? false ) && ( this._values?.length ?? 0 ) > 0;
    }

    /** Reference to an output expression */
    get isOutputRef(): boolean {
        return this.type === 'Output' && !this.isOutputDef;
    }

    get isRoot(): boolean {
        return this.parent === null;
    }

    get isSingleValue(): boolean {
        return this.isValue || this.isOutputRef || this.isMathValue || this.isBlankExpression;
    }

    get isValid(): boolean {
        if ( this._isValid === null ) this.validate();
        return this._isValid ?? false;
    }

    get isValidType(): boolean {
        return isValidType( this.type );
    }

    get isValue(): boolean {
        return isValueType( this.type );
    }

    /** Name of this element, if applicable */
    get name(): string {
        switch ( this.type ) {
            case 'Output':
            case 'Function':
            case 'Math':
                return this._value ?? '';
            default:
                return '';
        }
    }

    get options(): ExpressionOptions {
        if ( this._options !== null ) return this._options;
        return this.root !== this ? this.root.options : {};
    }
    set options( value: ExpressionOptions ) {
        this._options = value;
    }

    /** Output references used by this element or its children */
    get outputReferences(): string[] | null {
        if ( this._values === null ) return null;
        const outputRefs: string[] = [];
        for ( const child of this._values ) {
            if ( child.type === 'Output' ) {
                if ( !this.isRoot ) distinctAddToList( outputRefs, child.name );
            } else {
                distinctAddAllToList( outputRefs, child.outputReferences ?? [] );
            }
        }
        return outputRefs.length > 0 ? outputRefs : null;
    }

    get parent(): Element | null {
        return this._parent;
    }
    set parent( value: Element | null ) {
        this._parent?.removeChild( this );
        this._parent = value;
    }

    get root(): Element {
        if ( this._root === null || this._root.parent !== null ) {
            let nextParent = this.parent;
            while ( nextParent !== null && nextParent.parent !== null ) nextParent = nextParent.parent;
            this._root = nextParent;
        }
        return this._root ?? this;
    }

    get status(): 'Valid' | 'Invalid' {
        if ( this._isValid === null ) this.validate();
        return this.isValid ? 'Valid' : 'Invalid';
    }

    /** More detailed status, including a pointer into the source for errors */
    get statusMessage(): string | null {
        if ( this._isValid === null ) this.validate();
        let statusMessage = this._message;
        if ( this.type === 'Error' ) {
            let exprSuffix = this.value;
            let exprPrefix = this.root.value;
            if ( exprPrefix.endsWith( exprSuffix ) ) {
                exprPrefix = exprPrefix.substring( 0, exprPrefix.length - exprSuffix.length );
                const maxPrefixLength = ERROR_EXPRESSION_LENGTH >> 1;
                const maxSuffixLength = ERROR_EXPRESSION_LENGTH - maxPrefixLength;
                if ( exprPrefix.length > maxPrefixLength ) exprPrefix = exprPrefix.substring( exprPrefix.length - maxPrefixLength );
                if ( exprSuffix.length > maxSuffixLength ) exprSuffix = exprSuffix.substring( 0, maxSuffixLength );
                statusMessage = `${ statusMessage ?? '' }:\r\n\t${ exprPrefix }\r\n\t>>>${ exprSuffix }`;
            }
        }
        return statusMessage;
    }

    get type(): string {
        return this._type ?? 'Expression';
    }
    set type( value: string ) {
        if ( isType( value ) ) this._type = value;
        else console.error( `"${ value }" is not a valid expression element type` );
        this.markChanged();
    }

    get value(): string {
        if ( this.type === 'Number' ) return this._value ?? '0';
        if ( this.isMathValue ) return this._values?.[ 0 ].value ?? '';
        if ( this.isBlankExpression ) return '()';
        return this._value ?? '';
    }
    set value( value: string ) {
        this._value = value;
        this.markChanged();
    }

    /** Child elements */
    get values(): Element[] {
        if ( this.isMathValue ) return this._values?.[ 0 ].values ?? [];
        if ( this.isValue ) return [];
        this._values ??= [];
        return this._values;
    }

    // -------------------------------------------------------------------------
    // Tree manipulation
    // -------------------------------------------------------------------------

    addChild( child: Element ): void {
        this.values.push( child );
        child.parent = this;
        this.markChanged();
    }

    addChilds( childs: readonly Element[] ): void {
        for ( const child of childs ) this.addChild( child );
    }

    /**
     * Remove a child. If shiftIndex is true the gap is closed,
     * otherwise the child is replaced with a new blank expression.
     */
    removeChild( child: Element, shiftIndex = false ): void {
        const values = this.values;
        const childIndex = values.indexOf( child );
        if ( childIndex >= 0 ) {
            if ( shiftIndex ) values.splice( childIndex, 1 );
            else values[ childIndex ] = new Element();
            child.parent = null;
        }
        this.markChanged();
    }

    /** Clear the value and childs of this element */
    reset(): void {
        this._value = null;
        this._values = null;
        this.markChanged();
    }

    /** Clear cached values that need regenerating after a change */
    markChanged(): void {
        let isChanged = false;
        if ( this._isValid !== null ) {
            this._isValid = null;
            this._message = null;
            isChanged = true;
        }
        if ( this._formattedStrings.size > 0 ) {
            this._formattedStrings.clear();
            isChanged = true;
        }
        if ( isChanged ) this.parent?.markChanged();
    }

    /** Mark element as invalid with optional message */
    setInvalid( message: string | null ): void {
        this._isValid = false;
        this._message = message;
    }

    private validate(): void {
        if ( !this.isValidType ) {
            this.setInvalid( this._message ?? 'Unknown error occurred when parsing expression' );
        } else if ( this.isOutputDef ) {
            const r = validateOutputDefinition( this );
            this._isValid = r.valid;
            this._message = r.message;
        }
        if ( this._isValid === null ) {
            this._isValid = true;
            this._message = null;
            const invalidChild = this._values?.find( ( child ) => child.status !== 'Valid' );
            if ( invalidChild ) this.setInvalid( invalidChild.statusMessage );
        }
    }

    // -------------------------------------------------------------------------
    // Loading
    // -------------------------------------------------------------------------

    /** Load element from a default expression string */
    loadString( exprStr: string, expressionType?: string | null ): void {
        let pendingStr = exprStr.trim();
        if ( pendingStr.length === 0 ) return;
        this.reset();
        this.value = exprStr;

        let exprVal: Element | null;
        let parseRemainder: string;
        let parenthesesCount = 0;

        if ( pendingStr[ 0 ] === '(' ) {
            while ( pendingStr.startsWith( '(' ) ) {
                parenthesesCount++;
                pendingStr = pendingStr.substring( 1 ).trimStart();
            }
            ( { element: exprVal, remainder: parseRemainder } = parseExpressionString( pendingStr, expressionType ) );
            parseRemainder = parseRemainder.trimStart();
            while ( parseRemainder.startsWith( ')' ) ) {
                parenthesesCount--;
                parseRemainder = parseRemainder.substring( 1 ).trimStart();
            }
        } else {
            ( { element: exprVal, remainder: parseRemainder } = parseExpressionString( pendingStr, expressionType ) );
        }

        if ( exprVal !== null ) {
            this.addChild( exprVal );
            if ( parenthesesCount === 0 ) {
                // Subsequent "; $Name(...)" output definitions
                while ( parseRemainder.length > 0 && parseRemainder[ 0 ] === ';' ) {
                    parseRemainder = parseRemainder.substring( 1 ).trimStart();
                    const preParsedRemainder = parseRemainder;
                    const r = parseExpressionString( parseRemainder, expressionType );
                    let outputDef = r.element;
                    parseRemainder = r.remainder;
                    if ( outputDef !== null ) {
                        if ( outputDef.type !== 'Output' ) {
                            outputDef = new Element( 'Error', preParsedRemainder );
                            outputDef.setInvalid( 'Output definition was expected but not found' );
                        }
                        this.addChild( outputDef );
                    }
                    parseRemainder = parseRemainder.trimStart();
                }
                if ( parseRemainder.length > 0 ) this.addChild( new Element( 'Remainder', parseRemainder ) );
            } else {
                const errorChild = new Element( 'Error', parseRemainder );
                errorChild.setInvalid( 'Unbalanced parantheses found' );
                this.addChild( errorChild );
            }
        } else {
            this.value = exprStr;
        }
        this.markChanged();
    }

    // -------------------------------------------------------------------------
    // Formatting
    // -------------------------------------------------------------------------

    /** Generate an expression string in the given format (null = default expression syntax) */
    formatExpression( expressionType?: ExpressionFormat | null ): string {
        const key = expressionType ?? '';
        let formatted = this._formattedStrings.get( key );
        if ( formatted === undefined ) {
            switch ( this.type ) {
                case 'Expression':
                    formatted = this.formatAsExpression( expressionType );
                    break;
                case 'Function':
                    formatted = this.formatAsFunction( expressionType );
                    break;
                case 'Math':
                    formatted = this.formatAsMath( expressionType );
                    break;
                case 'Number':
                    formatted = this.value;
                    break;
                case 'Output':
                    formatted = this.formatAsOutput( expressionType );
                    break;
                case 'String':
                    formatted = this.formatAsString( expressionType );
                    break;
                case 'Variable':
                    formatted = this.formatAsVariable( expressionType );
                    break;
                default:
                    formatted = `{${ this.type } is not supported}`;
                    break;
            }
            if ( expressionType?.toLowerCase() === 'xslt' && this.parent?.isOutputDef ) {
                formatted = `<xsl:value-of select="${ formatted }"/>`;
            }
            this._formattedStrings.set( key, formatted );
        }
        return formatted;
    }

    /** Formatted strings of this element's childs */
    formatExpressionChilds( expressionType?: ExpressionFormat | null ): string[] {
        return rTrimValues( this.values ).map( ( child ) => child?.formatExpression( expressionType ) ?? 'NULL' );
    }

    private formatAsExpression( expressionType?: ExpressionFormat | null ): string {
        if ( this.parent === null ) {
            if ( expressionType != null ) {
                return this.values.find( ( child ) => !child.isOutputDef )?.formatExpression( expressionType ) ?? '';
            }
            return `${ valuesToString( expressionType, this.values, ';' ) };`;
        }
        return `(${ valuesToString( expressionType, this.values, '<ERROR/>' ) })`;
    }

    private formatAsFunction( expressionType?: ExpressionFormat | null ): string {
        const fmt = expressionType?.toLowerCase();

        const concatFunction = (): string => {
            const funcParams = this.formatExpressionChilds( expressionType );
            return fmt === 'oracle' || fmt === 'iseries'
                ? `(${ funcParams.join( ' || ' ) })`
                : `CONCAT(${ funcParams.join( ',' ) })`;
        };

        const padFunction = ( direction: 'left' | 'right' ): string | null => {
            const paramValues = rTrimValues( this.values );
            const padValue = paramValues[ 0 ]?.formatExpression( expressionType ) ?? "''";
            const padLength = paramValues[ 1 ]?.formatExpression( expressionType ) ?? '0';
            const padString = paramValues[ 2 ]?.formatExpression( expressionType ) ?? "' '";
            switch ( fmt ) {
                case 'mssql':
                    return direction === 'right'
                        ? `LEFT(ISNULL(${ padValue },'') + REPLICATE(${ padString },${ padLength }),${ padLength })`
                        : `RIGHT(REPLICATE(${ padString },${ padLength }) + ISNULL(${ padValue },''),${ padLength })`;
                case 'oracle':
                case 'iseries':
                case 'postgresql':
                    return `${ direction === 'right' ? 'RPAD' : 'LPAD' }(${ padValue },${ padLength },${ padString })`;
                default:
                    return null;
            }
        };

        /** format( value, pattern ): PostgreSQL has no FORMAT for numbers, so use TO_CHAR */
        const formatFunction = (): string | null => {
            if ( fmt !== 'postgresql' ) return null;
            const paramValues = rTrimValues( this.values );
            const value = paramValues[ 0 ]?.formatExpression( expressionType ) ?? 'NULL';
            const patternElement = paramValues[ 1 ];
            const pgPattern = patternElement?.type === 'String' ? toPostgresNumberPattern( patternElement.value ) : null;
            const pattern = pgPattern !== null
                ? `'${ pgPattern }'`
                : patternElement?.formatExpression( expressionType ) ?? "'FM999,999,999,990.00'";
            return `TO_CHAR(${ value },${ pattern })`;
        };

        const trimFunction = ( direction: 'left' | 'right' | null ): string => {
            const funcParams = this.formatExpressionChilds( expressionType );
            const trimValue = funcParams[ 0 ] ?? '';
            const trimString = funcParams[ 1 ];
            const trimStringParam = trimString ? `,${ trimString }` : '';
            let trimFunc = trimValue;
            if ( direction !== 'left' ) trimFunc = `RTRIM(${ trimFunc }${ trimStringParam })`;
            if ( direction !== 'right' ) trimFunc = `LTRIM(${ trimFunc }${ trimStringParam })`;
            return trimFunc;
        };

        const xsltFunctions = (): string | null => {
            if ( fmt !== 'xslt' ) return null;
            const funcParams = this.formatExpressionChilds( expressionType );
            let functionName = this.name;
            if ( functionName.startsWith( 'XSLT.' ) ) functionName = functionName.replaceAll( 'XSLT.', '' );
            else if ( functionName.startsWith( 'EASYProcess.' ) ) functionName = functionName.replaceAll( 'EASYProcess.', 'EASYProcess:' );
            return `${ functionName }(${ funcParams.join( ',' ) })`;
        };

        let exprStr: string | null = null;
        switch ( this.name.toLowerCase() ) {
            case 'format':
                exprStr = formatFunction();
                break;
            case 'concat':
                exprStr = concatFunction();
                break;
            case 'padleft':
                exprStr = padFunction( 'left' );
                break;
            case 'padright':
                exprStr = padFunction( 'right' );
                break;
            case 'trimleft':
                exprStr = trimFunction( 'left' );
                break;
            case 'trimright':
                exprStr = trimFunction( 'right' );
                break;
            case 'trim':
                exprStr = trimFunction( null );
                break;
            default:
                if ( this.name.startsWith( 'XSLT.' ) || this.name.startsWith( 'EASYProcess.' ) ) exprStr = xsltFunctions();
                break;
        }
        return exprStr ?? `${ this.value }(${ valuesToString( expressionType, this.values, ',' ) })`;
    }

    private formatAsMath( expressionType?: ExpressionFormat | null ): string {
        if ( this.isMathValue ) return this._values?.[ 0 ].formatExpression( expressionType ) ?? '';
        const op = this._value !== null && isMathOperator( this._value ) ? this._value : 'OpMissing';
        return valuesToString( expressionType, this.values, ` ${ op } ` );
    }

    private formatAsOutput( expressionType?: ExpressionFormat | null ): string {
        if ( expressionType?.toLowerCase() === 'xslt' ) {
            if ( this.isOutputDef ) return valuesToString( expressionType, this.values );
            return `$${ this.value }`;
        }
        if ( this.values.length > 0 ) {
            const inner = valuesToString( expressionType, this.values );
            return expressionType == null ? `$${ this.value }(${ inner })` : inner;
        }
        if ( expressionType != null ) return this.getOutputExpression( this.value, expressionType );
        return `$${ this.value }`;
    }

    private formatAsString( expressionType?: ExpressionFormat | null ): string {
        switch ( expressionType?.toLowerCase() ) {
            case 'xslt':
            case 'mssql':
            case 'oracle':
            case 'iseries':
            case 'postgresql':
                return `'${ this.value.replaceAll( "'", "''" ) }'`;
            default:
                return `"${ escapeString( this.value ) }"`;
        }
    }

    private formatAsVariable( expressionType?: ExpressionFormat | null ): string {
        const name = this.value;
        const applyDefaultTable = ( n: string ): string => {
            if ( n.includes( '.' ) ) return n;
            const defaultTable = this.options.defaultTable ?? '';
            return defaultTable.length > 0 ? `${ defaultTable }.${ n }` : n;
        };
        switch ( expressionType?.toLowerCase() ) {
            case 'xslt':
                // The C# version inspects the XSLT inputs' "IsArray" flag, but every branch emits $name.
                return `$${ name }`;
            case 'mssql':
                return `[${ applyDefaultTable( name ).replaceAll( '.', '].[' ) }]`;
            case 'oracle':
            case 'iseries':
            case 'postgresql':
                return `"${ applyDefaultTable( name ).replaceAll( '.', '"."' ) }"`;
            default:
                return `{${ name }}`;
        }
    }

    // -------------------------------------------------------------------------
    // Output definitions
    // -------------------------------------------------------------------------

    getOutputDefinitions(): Element[] {
        return this.root.values.filter( ( v ) => v.isOutputDef );
    }

    getOutputDefinition( name: string ): Element | undefined {
        return this.root.values.find( ( v ) => v.isOutputDef && v.name === name );
    }

    /** Expression string for a referenced output. Throws if the referenced definition is invalid. */
    getOutputExpression( name: string, expressionType?: ExpressionFormat | null ): string {
        const outputElement = this.getOutputDefinition( name );
        let outputExprStr: string | null = null;
        if ( outputElement ) {
            if ( outputElement.status === 'Invalid' ) {
                throw new Error( `Error occurred in output reference (${ outputElement.name }): ${ outputElement.statusMessage }` );
            }
            outputExprStr = outputElement.formatExpression( expressionType );
        }
        return outputExprStr ?? ( expressionType == null ? `$${ name }` : 'NULL' );
    }

    // -------------------------------------------------------------------------
    // Misc
    // -------------------------------------------------------------------------

    toString(): string {
        return this.formatExpression( null );
    }

    /** Return this element as XSLT */
    generateXSLT( inputs: XsltInputs | null ): string {
        this._inputs = inputs;
        if ( !this.isRoot || this.values.length === 0 ) return '';
        let xslt = '';
        let output = '';
        this.values.forEach( ( element, index ) => {
            if ( index === 0 ) {
                if ( element.name.length > 0 ) output = `<xsl:value-of select="$${ element.name }"/>`;
            } else {
                xslt += `<xsl:variable name="${ element.name }">${ element.formatExpression( 'XSLT' ) }</xsl:variable>`;
            }
        } );
        return `${ xslt }${ output }`;
    }

    /** JSON shape matching the C# Newtonsoft serialization (PascalCase, same conditional fields) */
    toJSON(): Record< string, unknown > {
        const json: Record< string, unknown > = { Expression: this.expression };
        if ( this.isBlank ) json.IsBlank = true;
        if ( this.isBlankExpression ) json.IsBlankExpression = true;
        if ( this.isBlankValue ) json.IsBlankValue = true;
        if ( this.isMathValue ) json.IsMathValue = true;
        if ( this.isOutputDef ) json.IsOutputDef = true;
        if ( this.isOutputRef ) json.IsOutputRef = true;
        if ( this.isRoot ) json.IsRoot = true;
        if ( this.isSingleValue ) json.IsSingleValue = true;
        json.IsValid = this.isValid;
        if ( this.isValidType ) json.IsValidType = true;
        if ( this.isValue ) json.IsValue = true;
        json.Name = this.name;
        json.Options = { DefaultTable: this.options.defaultTable ?? null };
        const refs = this.outputReferences;
        if ( refs !== null ) json.OutputReferences = refs;
        json.Status = this.status;
        if ( this._message !== null ) json.StatusMessage = this.statusMessage;
        json.Type = this.type;
        json.Value = this.value;
        if ( this.values.length > 0 || !this.isValue ) json.Values = this.values;
        return json;
    }
}
