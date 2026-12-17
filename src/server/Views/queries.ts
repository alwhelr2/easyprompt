import { infiniteQueryOptions } from '@tanstack/react-query';
import { getLowCodeViews } from './functions';
import type { InquireSearch } from '#/types/misc';

export const infiniteLowCodeViewsQueryOptions = ( data: InquireSearch ) =>
	infiniteQueryOptions( {
		queryKey: [ 'lowcode_views', data ],
		queryFn: async ( { pageParam: page } ) =>
			getLowCodeViews( {
				data: {
					...data,
					page
				}
			} ),
		initialPageParam: 1,
		getNextPageParam: ( { paging: { hasMore, currentPage } } ) =>
			hasMore ? currentPage + 1 : undefined
	} );
