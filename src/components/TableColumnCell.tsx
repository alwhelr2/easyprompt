import { useQuery } from '@tanstack/react-query';
import { useState, type PropsWithChildren } from 'react';
import Collapse from './Collapse';
import { getTableColumns } from '#/server/Database/functions';
import Loading from './Loading';

type TableColumnCellProps = {
	table: string;
	schema: string;
	columnCount: number;
};

const TableColumnCell = ( { table, schema, columnCount }: PropsWithChildren< TableColumnCellProps > ) => {

	const [ open, setOpen ] = useState( false );
	const { data: columns, isLoading } = useQuery( {
		queryKey: [ 'table_cols', table, schema ],
		queryFn: () => getTableColumns( { data: { table, schema } } ),
		enabled: open
	} );

	return isLoading ?
		<Loading className='m-8' /> :
		<>
			<span className='select-none link' onClick={ () => setOpen( prev => !prev ) }>{ columnCount } Columns{ !open ? '...' : undefined }</span>
			<Collapse
				open={ open }
			>
				<p className='font-bold'>Columns ({ columnCount })</p>
				<ol className='list-decimal max-h-187.5 flex flex-col flex-wrap pl-8'>
					{ columns?.map( ( { ColumnName, IsPrimaryKey, IsNullable } ) => (
						<li key={ ColumnName }>
							<span className='w-6 text-center inline-block cursor-pointer'>
								{ IsPrimaryKey ? <span title='Primary Key'>🔑</span> : IsNullable ? <span title='Allows NULL'>∅</span> : <>&nbsp;</> }
							</span>
							{ ColumnName }
						</li>
					) ) }
				</ol>
			</Collapse>
		</>;

};

export default TableColumnCell;