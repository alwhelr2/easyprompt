import { queryOptions } from '@tanstack/react-query';
import { getApplication, getApplications } from './functions';

export const applicationQueryOptions = queryOptions( {
	queryKey: [ 'application' ],
	queryFn: getApplication
} );

export const applicationsQueryOptions = queryOptions( {
	queryKey: [ 'applications' ],
	queryFn: getApplications
} );