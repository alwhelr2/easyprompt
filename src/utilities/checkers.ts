import { type CheckersState } from '#/stores/checkers';
import { CheckersPieceType, type CheckersPiece, type CheckersPosition } from '#/types/misc';

export const initGame = (): CheckersState => {

	const BOARD_SIZE = 8;

	const board: CheckersPiece[][] = [];
	for ( let i = 0; i < BOARD_SIZE; i++ ) {

		const col = [];
		for ( let j = 0; j < BOARD_SIZE; j++ )
			col.push( i < 3 ? ( i % 2 === 1 ? ( j % 2 === 1 ? CheckersPieceType.Empty : CheckersPieceType.Red ) : ( j % 2 === 1 ? CheckersPieceType.Red : CheckersPieceType.Empty ) ) : ( i > 4 ? ( i % 2 === 1 ? ( j % 2 === 1 ? CheckersPieceType.Empty : CheckersPieceType.Black ) : ( j % 2 === 1 ? CheckersPieceType.Black : CheckersPieceType.Empty ) ) : CheckersPieceType.Empty  ) );
		board.push( col.map( ( col ) => ( {
			type: col,
			king: false
		} ) ) );

	}

	return { board, validMoves: [] };

};

export const getCapturedPosition = (
	{ type }: CheckersPiece,
    from: CheckersPosition,
    to: CheckersPosition,
    board: CheckersPiece[][]
) => {

	const rowDiff = to.rowIndex - from.rowIndex;
    const colDiff = to.colIndex - from.colIndex;

    // A capture must jump exactly two squares diagonally.
    if (
        Math.abs( rowDiff ) !== 2 ||
        Math.abs( colDiff ) !== 2
    ) return null;

    // Regular pieces can only move forward.
    if (
        type === CheckersPieceType.Red && rowDiff !== 2 ||
        type === CheckersPieceType.Black && rowDiff !== -2
    ) return null;

    const capturedRow = from.rowIndex + rowDiff / 2;
    const capturedCol = from.colIndex + colDiff / 2;
    const capturedPiece = board[ capturedRow ][ capturedCol ];

    // There must be an opponent's piece in the middle.
    if (
        capturedPiece.type === CheckersPieceType.Empty ||
        capturedPiece.type === type
    ) return null;

    return {
        rowIndex: capturedRow,
        colIndex: capturedCol
    };

};

export const isValidMove = (
	piece: CheckersPiece,
	from: CheckersPosition,
	to: CheckersPosition,
	board: CheckersPiece[][]
) => {

	const { type } = piece;
	const { rowIndex: fromRow, colIndex: fromCol } = from;
	const { rowIndex: toRow, colIndex: toCol } = to;
	if ( board[ toRow ][ toCol ].type !== CheckersPieceType.Empty || board[ fromRow ][ fromCol ].type !== type )
		return false;

	const rowDiff = toRow - fromRow;
	const colDiff = toCol - fromCol;

	if ( Math.abs( colDiff ) !== Math.abs( rowDiff ) )
		return false;

	if ( Math.abs( rowDiff ) === 1 )
		return (
			type === CheckersPieceType.Red && rowDiff === 1 ||
			type === CheckersPieceType.Black && rowDiff === -1
		);

	return getCapturedPosition( piece, from, to, board ) !== null;

};

const isValidBoardLocation = (
	{ rowIndex, colIndex }: CheckersPosition
) => rowIndex >= 0 && rowIndex < 8 && colIndex >= 0 && colIndex < 8;

const getCaptureJumps = (
	piece: CheckersPiece,
	{ rowIndex, colIndex }: CheckersPosition,
	board: CheckersPiece[][]
): CheckersPosition[] => {
	
	const { type } = piece;
	const validCaptures = [ {
		rowIndex: rowIndex - 2, colIndex: colIndex - 2
	}, {
		rowIndex: rowIndex - 2, colIndex: colIndex + 2
	}, {
		rowIndex: rowIndex + 2, colIndex: colIndex - 2
	}, {
		rowIndex: rowIndex + 2, colIndex: colIndex + 2
	} ].filter( ( jumpLocation ) => {
		
		if ( !isValidBoardLocation( jumpLocation ) || board[ jumpLocation.rowIndex ][ jumpLocation.colIndex ].type !== CheckersPieceType.Empty ) return false;
		
		const rowDiff = jumpLocation.rowIndex - rowIndex;
		const colDiff = jumpLocation.colIndex - colIndex;
		
		if ( (
			type === CheckersPieceType.Red && rowDiff !== 2
		) || (
			type === CheckersPieceType.Black && rowDiff !== -2
		) ) return false;
		
		const capturedRow = rowIndex + rowDiff / 2;
		const capturedCol = colIndex + colDiff / 2;
		const capturedPiece = board[ capturedRow ][ capturedCol ];
		
		if (
			capturedPiece.type === CheckersPieceType.Empty ||
			capturedPiece.type === type
		) return false;

		return true;
		
	} );
	
	return [ ...validCaptures, ...validCaptures.flatMap( ( newJumpLocation ) => getCaptureJumps(
		piece, newJumpLocation, board
	) ) ]
	
};

export const getValidMoves = (
	piece: CheckersPiece,
	location: CheckersPosition,
	board: CheckersPiece[][]
) => {

	const { type } = piece;
	const { rowIndex, colIndex } = location;
	
	const singleJumps = [ {
		rowIndex: rowIndex - 1, colIndex: colIndex - 1
	}, {
		rowIndex: rowIndex - 1, colIndex: colIndex + 1
	}, {
		rowIndex: rowIndex + 1, colIndex: colIndex - 1
	}, {
		rowIndex: rowIndex + 1, colIndex: colIndex + 1
	} ].filter( ( {
		rowIndex,
		colIndex
	} ) => isValidBoardLocation( {
		rowIndex,
		colIndex
	} ) && board[ rowIndex ][ colIndex ].type === CheckersPieceType.Empty && ( (
		type === CheckersPieceType.Red && rowIndex - location.rowIndex === 1
	) || (
		type === CheckersPieceType.Black && rowIndex - location.rowIndex === -1
	) ) );
	
	const validJumps = [ ...singleJumps, ...getCaptureJumps(
		piece, location, board
	) ];
	return [
		...new Map(
			validJumps.map( ( item ) => [ `${ item.rowIndex }-${ item.colIndex }`, item ] )
		).values()
	];

};