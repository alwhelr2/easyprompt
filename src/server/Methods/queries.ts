import type { InquireSearch } from '#/types/misc';
import { infiniteQueryOptions } from '@tanstack/react-query';
import { getLowCodeMethods } from './functions';

export const infiniteLowCodeMethodsQueryOptions = ( data: InquireSearch ) =>
	infiniteQueryOptions( {
		queryKey: [ 'lowcode_methods', data ],
		queryFn: async ( { pageParam: page } ) =>
			getLowCodeMethods( {
				data: {
					...data,
					page
				}
			} ),
		initialPageParam: 1,
		getNextPageParam: ( { paging: { hasMore, currentPage } } ) =>
			hasMore ? currentPage + 1 : undefined
	} );
