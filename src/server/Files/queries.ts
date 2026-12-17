import { queryOptions } from '@tanstack/react-query';
import { getDirectoryListing } from './functions';
import type { EnvTenantApp } from '#/types/misc';

export const directoryListingOptions = ( {
	type,
	dir,
	...params
}: EnvTenantApp< {
	type: 'Web' | 'App';
	dir?: string;
	sortBy: string;
	sortOrder: 'ASC' | 'DESC';
} > ) =>
	queryOptions( {
		queryKey: [ 'webfiles', type, dir, params ],
		queryFn: () => getDirectoryListing( { data: { dir, type, ...params } } )
	} );
