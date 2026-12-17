import { DragDropProvider } from '@dnd-kit/react';
import { useSortable, isSortable } from '@dnd-kit/react/sortable';
import clsx from 'clsx';
import { ArrowDown, ArrowUpDown, Menu } from 'lucide-react';
import type { TableColumn } from '#/types/table';
import { useRef, useState } from 'react';
import Loading from '../Loading';
import type { RowData } from '#/types/misc';

type TableRowProps< T > = Omit< TableProps< T >, 'isLoading' | 'data' | 'onSort' > & {
	row: T;
	rowCount: number;
	rowIndex: number;
};

type TableProps< T > = {
    data?: T[];
    columns?: TableColumn< T >[];
	enableRowSelection?: boolean;
	onRowSelected?: ( data: T, selected: boolean ) => void;
	isLoading?: boolean;
	rowIsSelected?: boolean;
	rowSelection?: string | number;
	sortBy?: string;
	sortOrder?: 'ASC' | 'DESC';
	onSort?: ( sortColumn: string, sortOrder: 'ASC' | 'DESC' ) => void;
	rowsReorderable?: boolean;
	onRowReorder?: ( from: number, to: number, draggedRow: T ) => void;
	getRowId?: ( data: T ) => string | number;
};

function TableRow< T >( {
	columns,
	row,
	enableRowSelection,
	rowCount,
	rowIndex,
	getRowId,
	rowIsSelected,
	onRowSelected,
	rowsReorderable
}: TableRowProps< T > ) {

	const [ element, setElement ] = useState< Element | null >( null );
	const handle = useRef< SVGSVGElement | null >( null );
	const { isDragging } = useSortable( {
		index: rowIndex,
		id: getRowId?.( row ) ?? rowIndex,
		element,
		handle,
		disabled: !rowsReorderable,
		data: { row }
	} )

	return (
		<tr
			ref={ setElement }
			className={ clsx(
				rowIsSelected ? 'bg-cyan text-white' : 'odd:bg-[#E6E6E6] even:bg-white',
				enableRowSelection && 'hover:bg-[#61C0D1] hover:text-white cursor-pointer',
				isDragging && '[box-shadow:rgba(0,0,0,0.15)_0px_15px_25px,rgba(0,0,0,0.05)_0px_5px_10px]'
			) }
			onClick={ () => onRowSelected?.( row, !rowIsSelected ) }
		>
			{ columns!.map( ( {
				render,
				field,
				id,
				cellClassName
			}, i ) => (
				<td
					key={ field ?? id ?? i }
					className={
						clsx( 'p-2', cellClassName )
					}
				>
					{ field ?
						String( row[ field ] ?? '' ) :
						render?.( row, i, rowCount, id === 'drag-handle' ? handle : undefined )
					}
				</td>
			) ) }
		</tr>
	);

};

function Table< T extends RowData >( {
	isLoading,
	getRowId,
	data,
	columns: cols,
	rowsReorderable,
	rowSelection,
	sortBy,
	sortOrder,
	onSort,
	onRowReorder,
	...rest
}: TableProps< T > ) {

	const defaultColumns: TableColumn< T >[] = data?.[ 0 ] ? Object.keys( data[ 0 ] ).map( ( key ) => ( {
		id: key,
		header: key,
		render: ( row ) => row[ key ]
	} ) ) : [];
	const columns: TableColumn< T >[] = rowsReorderable ? [ {
		id: 'drag-handle',
		render: ( _, __, ___, handle ) => (
			<Menu
				ref={ handle }
				className='text-cyan cursor-pointer'
				size={ 36 }
			/>
		),
		headerClassName: 'w-13 min-w-fit-content',
		cellClassName: 'w-13 min-w-fit-content'
	}, ...( cols ?? defaultColumns ) ] : ( cols ?? defaultColumns );

	return (
		<DragDropProvider
			onDragEnd={ ( event ) => {
				const { source } = event.operation;
				if ( !isSortable( source ) ) return;
				const { initialIndex, index } = source;
				onRowReorder?.( initialIndex, index, source.data.row );
			} }
		>
			<div className='w-full relative flex flex-col overflow-hidden rounded-[10px] bg-[#414B56] [box-shadow:rgba(0,0,0,0.4)_0px_2px_4px,rgba(0,0,0,0.3)_0px_7px_13px_-3px,rgba(0,0,0,0.2)_0px_-3px_0px_inset] [scrollbar-color:#B6B6B6_transparent] h-fit max-h-full'>
 				<div className='overflow-x-auto overflow-y-auto'>
					<table className='border-spacing-0 w-full bg-white border-collapse break-all'>
 						<thead className='sticky top-0 bg-[#414B56] z-1'>
							<tr>
								{ columns.map( ( column ) => (
									<th
										key={ column.field ?? column.id }
										className={ clsx(
											'whitespace-nowrap font-bold p-2 text-white text-lg text-left select-none',
											column.sortable && 'cursor-pointer',
											column.headerClassName
										) }
										onClick={ () => {
											if ( !column.sortable ) return;
											if ( column.sortColumn !== sortBy ) onSort?.( column.sortColumn, 'ASC' );
											else if ( sortOrder === 'ASC' ) onSort?.( column.sortColumn, 'DESC' );
											else if ( sortOrder === 'DESC' ) onSort?.( column.sortColumn, 'ASC' );
										} }
									>
										{ column.header }
										{ column.sortable && (
											column.sortColumn === sortBy ? (
												<ArrowDown className={
													clsx( 'inline-block ml-2 transition-transform duration-150 ease-in', sortOrder === 'DESC' && 'rotate-x-180' )
												} />
											) : <ArrowUpDown className='inline-block ml-2 opacity-40' />
										) }
									</th>
								) ) }
							</tr>
						</thead>
						<tbody>
							{ isLoading ? (
								<tr className='h-12.5'>
									<td>
										<Loading className='absolute left-1/2 top-1/2 -translate-x-1/2 translate-y-0.5' />
									</td>
								</tr>
							) : data?.map( ( row, i ) => (
								<TableRow
									rowIsSelected={ getRowId ? getRowId( row ) === rowSelection : undefined }
									key={ getRowId?.( row ) ?? i }
									columns={ columns }
									rowsReorderable={ rowsReorderable }
									row={ row }
									getRowId={ getRowId }
									rowCount={ data?.length ?? 0 }
									rowIndex={ i }
									{ ...rest }
								/>
							) ) }
						</tbody>
					</table>
				</div>
			</div>
		</DragDropProvider>
	);

};

export default Table;