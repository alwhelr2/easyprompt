import LoginForm from '#/components/layout/LoginForm';
import { currentSessionQueryOptions } from '#/server/Auth/queries';
import { useQuery } from '@tanstack/react-query';
import { createFileRoute, redirect } from '@tanstack/react-router';
import { useEffect, useEffectEvent } from 'react';

export const Route = createFileRoute( '/IDEv2/$env/$tenant_app/Page/Login' )( {
	component: Login,
	validateSearch: ( data: { redirectUrl?: string } ) => data,
	head: () => ( { meta: [ { title: 'Login' } ] } ),
	staticData: {
		skipAuthCheck: true
	},
	beforeLoad: async ( { params, context: { queryClient, env, tenant, app } } ) => {
		const user = await queryClient.query(
			currentSessionQueryOptions( {
				app,
				env,
				tenant
			} )
		);
		if ( user )
			throw redirect( {
				to: '/IDEv2/$env/$tenant_app/Page/Home',
				params
			} );
	}
} );

function Login() {

	const envTenantApp = Route.useRouteContext( {
		select: ( { env, tenant, app } ) => ( { env, tenant, app } )
	} );
	const { data: user } = useQuery( currentSessionQueryOptions( envTenantApp ) );
	const navigate = Route.useNavigate();
	const { redirectUrl } = Route.useSearch( {
		select: ( { redirectUrl } ) => ( { redirectUrl } )
	} );
	const onLogin = useEffectEvent( async () =>
		navigate( {
			to: redirectUrl ?? '/IDEv2/$env/$tenant_app/Page/Home'
		} )
	);

	useEffect( () => {

		if ( user )
			void onLogin();

	}, [ user ] );

	return (
		<div className='p-4'>
			<LoginForm />
		</div>
	);

}