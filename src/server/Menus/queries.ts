import type { InquireSearch } from '#/types/misc';
import { infiniteQueryOptions } from '@tanstack/react-query';
import { getMenuItems, getMenus } from './functions';

export const infiniteMenuQueryOptions = ( data: InquireSearch ) =>
	infiniteQueryOptions( {
		queryKey: [ 'menus', data ],
		queryFn: async ( { pageParam: page } ) =>
			getMenus( {
				data: {
					...data,
					page
				}
			} ),
		initialPageParam: 1,
		getNextPageParam: ( { paging: { hasMore, currentPage } } ) =>
			hasMore ? currentPage + 1 : undefined
	} );

export const infiniteMenuItemQueryOptions = ( data: InquireSearch ) =>
	infiniteQueryOptions( {
		queryKey: [ 'menuItems', data ],
		queryFn: async ( { pageParam: page } ) =>
			getMenuItems( {
				data: {
					...data,
					page
				}
			} ),
		initialPageParam: 1,
		getNextPageParam: ( { paging: { hasMore, currentPage } } ) =>
			hasMore ? currentPage + 1 : undefined
	} );
