import AppMenu from '#/components/modals/AppMenu';
import { currentSessionQueryOptions } from '#/server/Auth/queries';
import { useEASYProcessStore } from '#/stores/easyprocess';
import { useQuery } from '@tanstack/react-query';
import { createFileRoute, Outlet, redirect, useRouterState } from '@tanstack/react-router';
import { useEffect, useEffectEvent } from 'react';
import { useShallow } from 'zustand/react/shallow';

export const Route = createFileRoute( '/IDEv2/$env/$tenant_app/Page' )( {
	beforeLoad: async ( { matches, params, context: { queryClient, ...envTenantApp }, location } ) => {
		const isPublic = matches.some( ( match ) => match.staticData.skipAuthCheck );
		if ( isPublic ) return { user: null };
		const user = await queryClient.query( {
			...currentSessionQueryOptions( envTenantApp ),
			staleTime: 0
		} );
		if ( !user )
			throw redirect( {
				to: '/IDEv2/$env/$tenant_app/Page/Login',
				params,
				search: {
					redirectUrl: location.href
				}
			} );
		return { user };
	},
	component: Page
} );

function Page() {

	const envTenantApp = Route.useRouteContext( {
		select: ( { env, tenant, app } ) => ( { env, tenant, app } )
	} );
	const { setUser } = useEASYProcessStore(
		useShallow( ( { setUser } ) => ( { setUser } ) )
	);
	const { data: user } = useQuery( currentSessionQueryOptions( envTenantApp ) );
	const navigate = Route.useNavigate();
	const location = useRouterState( { select: ( { location } ) => location } );
	const onLogout = useEffectEvent( () => {
		if ( location.pathname.substring( location.pathname.lastIndexOf( '/' ) + 1 ) !== 'Login' )
			return navigate( {
				to: '/IDEv2/$env/$tenant_app/Page/Login',
				search: {
					redirectUrl: location.href
				}
			} );
	} );

	useEffect( () => {

		if ( !user )
			void onLogout();

		setUser( user );

	}, [ user ] );

	return (
		<>
			<AppMenu />
			<Outlet />
		</>
	);

}