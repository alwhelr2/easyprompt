import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query';
import { getDatasource, getDatasourceColumns, getDatasourceFilters, getDatasources, getDatasourceTableJoinCols, getDatasourceTableJoins, runDatasource } from './functions';
import type { InquireSearch } from '#/types/misc';

export const infiniteRunDatasourceQueryOptions = ( data: InquireSearch ) =>
	infiniteQueryOptions( {
		queryKey: [ 'ncgrid', data ],
		queryFn: async ( { pageParam: page } ) =>
			runDatasource( {
				data: {
					...data,
					page
				}
			} ),
		initialPageParam: 1,
		getNextPageParam: ( { paging: { hasMore, currentPage } } ) =>
			hasMore ? currentPage + 1 : undefined
	} );

export const infiniteDatasourceQueryOptions = ( data: InquireSearch ) =>
	infiniteQueryOptions( {
		queryKey: [ 'datasource', data ],
		queryFn: async ( { pageParam: page } ) =>
			getDatasources( {
				data: {
					...data,
					page
				}
			} ),
		initialPageParam: 1,
		getNextPageParam: ( { paging: { hasMore, currentPage } } ) =>
			hasMore ? currentPage + 1 : undefined
	} );

export const datasourceColQueryOptions = ( data: Pick< InquireSearch, 'filters' > ) => queryOptions( {
	queryKey: [ 'gridcols', data ],
	queryFn: () => getDatasourceColumns( { data } )
} );

export const datasourceTableJoinColumnQueryOptions = ( data: Pick< InquireSearch, 'filters' > ) => queryOptions( {
	queryKey: [ 'datasourcetablejoincols', data ],
	queryFn: () => getDatasourceTableJoinCols( { data } )
} );

export const datasourceTableJoinQueryOptions = ( data: Pick< InquireSearch, 'filters' > ) => queryOptions( {
	queryKey: [ 'datasourcetablejoins', data ],
	queryFn: () => getDatasourceTableJoins( { data } )
} );

export const datasourceFilterQueryOptions = ( data: Pick< InquireSearch, 'filters' > ) => queryOptions( {
	queryKey: [ 'datasourcefilters', data ],
	queryFn: () => getDatasourceFilters( { data } )
} );

export const datasourceQueryOptions = ( data: Pick< InquireSearch, 'filters' > ) => queryOptions( {
	queryKey: [ 'datasource', data ],
	queryFn: () => getDatasource( { data } )
} );