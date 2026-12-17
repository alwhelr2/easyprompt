import type { EnvTenantApp, InquireSearch } from '#/types/misc';
import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query';
import { getCurrentUserFn, getUsers } from './functions';

export const currentSessionQueryOptions = ( sessionType: EnvTenantApp ) =>
	queryOptions( {
		queryKey: [ 'session', sessionType ],
		queryFn: () => getCurrentUserFn( { data: sessionType } )
	} );

export const infiniteUserQueryOptions = ( data: InquireSearch ) =>
	infiniteQueryOptions( {
		queryKey: [ 'menus', data ],
		queryFn: async ( { pageParam: page } ) =>
			getUsers( {
				data: {
					...data,
					page
				}
			} ),
		initialPageParam: 1,
		getNextPageParam: ( { paging: { hasMore, currentPage } } ) =>
			hasMore ? currentPage + 1 : undefined
	} );