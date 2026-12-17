import { datasourceColQueryOptions, infiniteRunDatasourceQueryOptions } from '#/server/Datasources/queries';
import { useInfiniteQuery, useSuspenseQuery } from '@tanstack/react-query';
import Table from './controls/Table';

type NoCodeGridProps = {
	gridId: string;
	processId?: string;
};

function NoCodeGrid( { gridId, processId }: NoCodeGridProps ) {

	const { data, isLoading: recordsLoading } =
		useInfiniteQuery( {
			...infiniteRunDatasourceQueryOptions( {
				filters: {
					gridId, processId
				},
				page: 1, sortOrder: [ 'ASC' ], sortBy: [], pageSize: 100
			} )
		} );
	const records = data?.pages.flatMap( ( { items: records } ) => records ) ?? [];
	const { data: columns } = useSuspenseQuery( datasourceColQueryOptions( { filters: { gridId } } ) );

	return (
		<Table
			data={ records }
			isLoading={ recordsLoading }
			columns={ columns.filter( ( {
				active, pageVisibility
			} ) => active?.toLowerCase() === 'true' && pageVisibility?.toLowerCase() === 'show' ).map( ( {
				columnId: field,
				columnDescription: header
			} ) => ( {
				field,
				header,
				cellClassName: 'whitespace-nowrap'
			} ) ) }
		/>
	);

};

export default NoCodeGrid;