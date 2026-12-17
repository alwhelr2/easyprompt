import { useCheckersStore } from '#/stores/checkers';
import { createFileRoute } from '@tanstack/react-router';
import clsx from 'clsx';
import { useShallow } from 'zustand/react/shallow';
import { DragDropProvider, useDraggable, useDroppable } from '@dnd-kit/react';
import { getValidMoves } from '#/utilities/checkers';
import { CheckersPieceType } from '#/types/misc';
import { type CheckersPiece as CP } from '#/types/misc';

export const Route = createFileRoute( '/Checkers' )( {
	component: Checkers
} );

type CheckersPieceProps = {
	rowIndex: number;
	colIndex: number;
	cell: CP;
	board: CP[][];
};

function CheckersPiece( {
	rowIndex,
	colIndex,
	cell: piece
}: CheckersPieceProps ) {

	const { type } = piece;
	const { ref: dragRef } = useDraggable( {
		id: `${ rowIndex }_${ colIndex }`,
		data: { rowIndex, colIndex, piece }
	} );

	return (
		<div
			ref={ dragRef }
			className={ clsx(
				'checkers block w-[85%] aspect-square rounded-[50%] shadow-[inset_0_3px_4px_rgb(255_255_255/20%),inset_0_-4px_4px_rgb(0_0_0/30%),0_2px_4px_rgb(0_0_0/35%)]',
				type === CheckersPieceType.Red ? 'bg-[#DC2826] border-2 border-[#991B1B]' : 'bg-[#292524] border-2 border-[#0C0A09]'
			) }
		/>
	);

};

type CheckersCellProps = CheckersPieceProps;

function CheckersCell( {
	cell,
	rowIndex,
	colIndex,
	board
}: CheckersCellProps ) {

	const { validMoves } = useCheckersStore(
		useShallow( ( { validMoves } ) => ( { validMoves } ) )
	);
	const isValidMove = validMoves.some( ( { rowIndex: rI, colIndex: cI } ) => rI === rowIndex && cI === colIndex );
	const { ref: dropRef } = useDroppable( {
		id: `${ rowIndex }_${ colIndex }`,
		disabled: cell.type !== CheckersPieceType.Empty,
		data: { type: cell.type, rowIndex, colIndex },
		accept: () => isValidMove
	} );

	return (
		<div ref={ dropRef } className={ clsx( cell.type === CheckersPieceType.Empty && 'cursor-default!', ( rowIndex + colIndex ) % 2 === 1 ? 'bg-[#916747]' : 'bg-[#F0D9b5]', 'flex items-center justify-center min-w-0 aspect-square p-[10%] border-0 cursor-pointer', validMoves.some( ( { rowIndex: rI, colIndex: cI } ) => rI === rowIndex && cI === colIndex ) && `relative after:content-[''] after:bg-[rgba(50,205,50,0.25)] after:absolute after:h-full after:w-full` ) }>
			{ cell.type !== CheckersPieceType.Empty && (
				<CheckersPiece
					key={ `${ rowIndex }-${ colIndex }` }
					cell={ cell }
					rowIndex={ rowIndex }
					colIndex={ colIndex }
					board={ board }
				/>
			) }
		</div>
	);

};

function Checkers() {

	const { board, movePiece, setValidMoves } = useCheckersStore(
		useShallow( ( { board, movePiece, setValidMoves } ) => ( { board, movePiece, setValidMoves } ) )
	);

	return (
		<DragDropProvider
			onDragStart={ ( { operation } ) => {
				const { source } = operation;
				if ( !source ) return;
				const { data: { piece, rowIndex, colIndex } } = source;
				setValidMoves( getValidMoves( piece, {
					rowIndex, colIndex
				}, board ) );
			} }
			onDragEnd={ ( { operation } ) => {
				setValidMoves( [] );
				const { source, target } = operation;
				if ( !source || !target ) return;
				const { data: { piece, rowIndex: fromRow, colIndex: fromCol } } = source;
				const { data: { rowIndex: toRow, colIndex: toCol } } = target;
				movePiece( piece, { rowIndex: fromRow, colIndex: fromCol }, { rowIndex: toRow, colIndex: toCol } );
			} }
		>
			<div className='mx-auto grid grid-cols-8 w-[min(90vw,600px)] aspect-square border-4 border-[#292524] overflow-hidden'>
				{ board.map( ( row, rowIndex ) => (
					row.map( ( cell, colIndex ) => (
						<CheckersCell
							key={ `${ rowIndex }_${ colIndex }` }
							cell={ cell }
							rowIndex={ rowIndex }
							colIndex={ colIndex }
							board={ board }
						/>
					) )
				) ) }
			</div>
		</DragDropProvider>
	);

};