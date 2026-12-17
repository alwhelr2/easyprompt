import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query';
import { getNameValue, getNameValueCollection, getNameValues } from './functions';
import type { InquireSearch } from '#/types/misc';

export const infiniteNameValueQueryOptions = ( data: InquireSearch ) =>
	infiniteQueryOptions( {
		queryKey: [ 'name_value', data ],
		queryFn: async ( { pageParam: page } ) =>
			getNameValues( {
				data: {
					...data,
					page
				}
			} ),
		initialPageParam: 1,
		getNextPageParam: ( { paging: { hasMore, currentPage } } ) =>
			hasMore ? currentPage + 1 : undefined
	} );

export const infiniteNameValueCollectionQueryOptions = ( data: InquireSearch ) =>
	infiniteQueryOptions( {
		queryKey: [ 'name_value_collection', data ],
		queryFn: async ( { pageParam: page } ) =>
			getNameValueCollection( {
				data: {
					...data,
					page
				}
			} ),
		initialPageParam: 1,
		getNextPageParam: ( { paging: { hasMore, currentPage } } ) =>
			hasMore ? currentPage + 1 : undefined
	} );

export const nameValueQueryOptions = ( data: string ) =>
	queryOptions( {
		queryKey: [ 'namevalue', data ],
		queryFn: async () => getNameValue( { data } )
	} );
