import { CheckersPieceType, type CheckersPiece, type CheckersPosition } from '#/types/misc';
import { getCapturedPosition, initGame } from '#/utilities/checkers';
import { create } from 'zustand/react';

export type CheckersState = {
	board: CheckersPiece[][];
	validMoves: CheckersPosition[];
};

type CheckersStore = CheckersState & {
	movePiece: ( cell: CheckersPiece, from: CheckersPosition, to: CheckersPosition ) => void;
	setValidMoves: ( moves: CheckersPosition[] ) => void;
};

export const useCheckersStore = create< CheckersStore >()(
	( set ) => ( {
		...initGame(),
		movePiece: ( cell, from, to ) => set( ( { board } ) => {

			const { type } = cell;
			const { rowIndex: fromRow, colIndex: fromCol } = from;
			const { rowIndex: toRow, colIndex: toCol } = to;

			const captured = getCapturedPosition(
				cell,
				from,
				to,
				board
			);

			const nextBoard = board.map( ( row ) => [ ...row ] );
			nextBoard[ fromRow ][ fromCol ].type =
				CheckersPieceType.Empty;

			if ( captured )
				nextBoard[ captured.rowIndex ][ captured.colIndex ].type =
					CheckersPieceType.Empty;

			nextBoard[ toRow ][ toCol ].type = type;

			return {
				board: nextBoard
			};

		} ),
		setValidMoves: ( moves ) => set( () => ( { validMoves: moves } ) )
	} )
);