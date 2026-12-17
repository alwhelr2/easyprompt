import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query';
import { getConfigurations, getConfigurationVariables } from './functions';
import * as z from 'zod';
import type { ConfigurationsSearchSchema } from '#/misc/routeSearches';

export const infiniteConfigurationQueryOptions = ( data: z.infer< typeof ConfigurationsSearchSchema > ) =>
	infiniteQueryOptions( {
		queryKey: [ 'configuration', data ],
		queryFn: async ( { pageParam: page } ) =>
			getConfigurations( {
				data: {
					...data,
					page
				}
			} ),
		initialPageParam: 1,
		getNextPageParam: ( { paging: { hasMore, currentPage } } ) =>
			hasMore ? currentPage + 1 : undefined
	} );

export const configurationVariableQueryOptions = ( data: z.infer< typeof ConfigurationsSearchSchema > ) =>
	queryOptions( {
		queryKey: [ 'configuration_variables', data ],
		queryFn: () => getConfigurationVariables( { data } )
	} );
