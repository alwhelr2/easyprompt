import type { InquireSearch } from '#/types/misc';
import { infiniteQueryOptions } from '@tanstack/react-query';
import { getRESTResources } from './functions';

export const infiniteRESTResourceQueryOptions = ( data: InquireSearch ) =>
	infiniteQueryOptions( {
		queryKey: [ 'rest_resources', data ],
		queryFn: async ( { pageParam: page } ) =>
			getRESTResources( {
				data: {
					...data,
					page
				}
			} ),
		initialPageParam: 1,
		getNextPageParam: ( { paging: { hasMore, currentPage } } ) =>
			hasMore ? currentPage + 1 : undefined
	} );
