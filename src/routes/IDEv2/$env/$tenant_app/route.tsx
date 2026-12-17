import { EnvironmentTenantApplication, envTenantAppSchema } from '#/schemas/misc';
import { getApplication } from '#/server/Applications/functions';
import { createFileRoute, notFound } from '@tanstack/react-router';

export const Route = createFileRoute( '/IDEv2/$env/$tenant_app' )( {
	beforeLoad: ( { params } ) => EnvironmentTenantApplication.parse( params ),
	loader: async ( { location } ) => {

		const { env } = envTenantAppSchema.parse( location.pathname );
		// console.log( 'Looking for application!' );
		const apps = await getApplication();
		if ( apps.length !== 1 || !apps[ 0 ].app || !apps[ 0 ].tenant )
			throw notFound( {
				data: 'Application not found!'
			} );
		const [ { app, tenant } ] = apps;
		return { env, tenant, app };

	},
	shouldReload: false,
	gcTime: 0
} );