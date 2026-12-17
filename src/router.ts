import {
	createRouter as createTanStackRouter
	// parseSearchWith,
	// stringifySearchWith
} from '@tanstack/react-router';
import { routeTree } from './routeTree.gen';
import { setupRouterSsrQueryIntegration } from '@tanstack/react-router-ssr-query';
// import { getContext } from './integrations/tanstack-query/root-provider';
import NotFound from './components/NotFound';
// import { parse, stringify } from 'jsurl2';
import { useEASYProcessStore } from './stores/easyprocess';
import { envTenantAppSchema } from './schemas/misc';
import { keepPreviousData, QueryClient } from '@tanstack/react-query';

export function getRouter() {

	const queryClient = new QueryClient( {
		defaultOptions: {
			queries: {
				staleTime: 30 * 1000,
				placeholderData: keepPreviousData
			}
		}
	} );
	const router = createTanStackRouter( {
		routeTree,
		context: {
			queryClient
		},
		scrollRestoration: true,
		defaultPreload: 'intent',
		defaultPreloadStaleTime: 0,
		scrollToTopSelectors: [ '#home' ],
		defaultNotFoundComponent: NotFound,
		// parseSearch: parseSearchWith( parse ),
		// stringifySearch: stringifySearchWith( stringify )
	} );

	router.subscribe( 'onResolved', ( params ) => {

		const { toLocation: { pathname, href } } = params;
		const { success: onIDEPage, data: envTenantApp } = envTenantAppSchema.safeParse( pathname );
		const pageName = pathname.split( '/' ).pop();
		const unTrackedPages = [
			'Login', 'Home'
		];
		if ( onIDEPage && pageName && pageName !== '' && !unTrackedPages.includes( pageName ) )
			useEASYProcessStore.getState().addLink( pageName, href, envTenantApp );

	} );

	setupRouterSsrQueryIntegration( {
		router,
		queryClient
	} );

	return router;

}

declare global {
    interface BigInt {
        toJSON(): number;
    }
}

BigInt.prototype.toJSON = function () { return Number( this ) }

declare module '@tanstack/react-router' {
	interface Register {
		router: ReturnType< typeof getRouter >;
	}
	interface StaticDataRouteOption {
		skipAuthCheck?: true;
	}
}