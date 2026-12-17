import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query';
import { getBusinessProcess, getBusinessProcessCategories, getBusinessProcessEmailTemplates, getBusinessProcessEntities, getBusinessProcesses, getBusinessProcessForms, getBusinessProcessGroups } from './functions';
import type { InquireSearch } from '#/types/misc';

export const infiniteBusinessProcessQueryOptions = ( data: InquireSearch ) =>
	infiniteQueryOptions( {
		queryKey: [ 'business_process', data ],
		queryFn: async ( { pageParam: page } ) =>
			getBusinessProcesses( {
				data: {
					...data,
					page
				}
			} ),
		initialPageParam: 1,
		getNextPageParam: ( { paging: { hasMore, currentPage } } ) =>
			hasMore ? currentPage + 1 : undefined,
		placeholderData: ( prevData ) => prevData
	} );

export const infiniteBusinessProcessCategoryQueryOptions = ( data: InquireSearch ) =>
	infiniteQueryOptions( {
		queryKey: [ 'business_process_category', data ],
		queryFn: async ( { pageParam: page } ) =>
			getBusinessProcessCategories( {
				data: {
					...data,
					page
				}
			} ),
		initialPageParam: 1,
		getNextPageParam: ( { paging: { hasMore, currentPage } } ) =>
			hasMore ? currentPage + 1 : undefined,
		placeholderData: ( prevData ) => prevData
	} );

export const bpFormQueryOptions = ( data: Pick< InquireSearch, 'filters' > ) => queryOptions( {
	queryKey: [ 'bpforms', data ],
	queryFn: () => getBusinessProcessForms( { data } )
} );

export const bpQueryOptions = ( data: Pick< InquireSearch, 'filters' > ) => queryOptions( {
	queryKey: [ 'bp', data ],
	queryFn: () => getBusinessProcess( { data } )
} );

export const bpEntityQueryOptions = ( data: Pick< InquireSearch, 'filters' > ) => queryOptions( {
	queryKey: [ 'bpentity', data ],
	queryFn: () => getBusinessProcessEntities( { data } )
} );

export const bpEmailQueryOptions = ( data: Pick< InquireSearch, 'filters' > ) => queryOptions( {
	queryKey: [ 'bpemail', data ],
	queryFn: () => getBusinessProcessEmailTemplates( { data } )
} );

export const bpGroupQueryOptions = ( data: Pick< InquireSearch, 'filters' > ) => queryOptions( {
	queryKey: [ 'bpgroup', data ],
	queryFn: () => getBusinessProcessGroups( { data } )
} );