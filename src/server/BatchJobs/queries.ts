import { infiniteQueryOptions } from '@tanstack/react-query';
import { getBatchJobs } from './functions';
import type { InquireSearch } from '#/types/misc';

export const infiniteBatchJobQueryOptions = ( data: InquireSearch ) =>
	infiniteQueryOptions( {
		queryKey: [ 'batchjob', data ],
		queryFn: async ( { pageParam: page } ) =>
			getBatchJobs( {
				data: {
					...data,
					page
				}
			} ),
		initialPageParam: 1,
		getNextPageParam: ( { paging: { hasMore, currentPage } } ) =>
			hasMore ? currentPage + 1 : undefined
	} );