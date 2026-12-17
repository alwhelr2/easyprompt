import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query';
import { getJobs, getProjectHistory, getProjectObjects, getProjects, getTasks } from './functions';
import type { InquireSearch } from '#/types/misc';

export const infiniteProjectQueryOptions = ( data: InquireSearch ) =>
	infiniteQueryOptions( {
		queryKey: [ 'projects', data ],
		queryFn: async ( { pageParam: page } ) =>
			getProjects( {
				data: {
					...data,
					page
				}
			} ),
		initialPageParam: 1,
		getNextPageParam: ( { paging: { hasMore, currentPage } } ) =>
			hasMore ? currentPage + 1 : undefined
	} );

export const projectObjectsQueryOptions = ( data: { projectId: string } ) =>
	queryOptions( {
		queryKey: [ 'project_objects', data ],
		queryFn: () => getProjectObjects( { data } )
	} );

export const projectHistoryQueryOptions = ( data: { projectId: string } ) =>
	queryOptions( {
		queryKey: [ 'project_history', data ],
		queryFn: () => getProjectHistory( { data } )
	} );

export const infiniteJobQueryOptions = ( data: InquireSearch ) =>
	infiniteQueryOptions( {
		queryKey: [ 'jobs', data ],
		queryFn: async ( { pageParam: page } ) =>
			getJobs( {
				data: {
					...data,
					page
				}
			} ),
		initialPageParam: 1,
		getNextPageParam: ( { paging: { hasMore, currentPage } } ) =>
			hasMore ? currentPage + 1 : undefined
	} );

export const infiniteTaskQueryOptions = ( data: InquireSearch ) =>
	infiniteQueryOptions( {
		queryKey: [ 'tasks', data ],
		queryFn: async ( { pageParam: page } ) =>
			getTasks( {
				data: {
					...data,
					page
				}
			} ),
		initialPageParam: 1,
		getNextPageParam: ( { paging: { hasMore, currentPage } } ) =>
			hasMore ? currentPage + 1 : undefined
	} );
