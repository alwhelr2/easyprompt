import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query';
import { getTables, getDatabaseTables, getTableSchemas, getTableRecords, getTablePaths } from './functions';
import type { InquireSearch } from '#/types/misc';

export const tablesQueryOptions = ( data: { tablePath: string; tableName: string; connectionInstance: string; } ) => queryOptions( {
	queryKey: [ 'tables', data ],
	queryFn: () => getTables( { data } )
} );

export const tablePathsQueryOptions = ( connectionInstance: string ) => queryOptions( {
	queryKey: [ 'database_tablepaths', connectionInstance ],
	queryFn: () => getTablePaths( { data: { connectionInstance } } )
} );

export const infiniteDatabaseTableQueryOptions = ( data: InquireSearch ) =>
	infiniteQueryOptions( {
		queryKey: [ 'database_table', data ],
		queryFn: async ( { pageParam: page } ) =>
			getDatabaseTables( {
				data: {
					...data,
					page
				}
			} ),
		initialPageParam: 1,
		getNextPageParam: ( { paging: { hasMore, currentPage } } ) =>
			hasMore ? currentPage + 1 : undefined
	} );

export const tableSchemaQueryOptions = ( data: {
	connectionInstance?: string;
	tablePath?: string;
} ) =>
	queryOptions( {
		queryKey: [ 'database_tableschemas', data ],
		queryFn: () => getTableSchemas( { data } )
	} );

export const infiniteTableRecordsQueryOptions = ( data: InquireSearch ) =>
	infiniteQueryOptions( {
		queryKey: [ 'database_tablerecords', data ],
		queryFn: async ( { pageParam: page } ) =>
			getTableRecords( {
				data: {
					...data,
					page
				}
			} ),
		initialPageParam: 1,
		getNextPageParam: ( { paging: { hasMore, currentPage } } ) =>
			hasMore ? currentPage + 1 : undefined,
		enabled: !!data.filters.schema && !!data.filters.tableName && data.filters.schema !== '' && data.filters.tableName !== ''
	} );