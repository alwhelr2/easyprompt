import Files from '#/components/layout/Files';
import { FilesSearchMiddleware, FilesSearchSchema } from '#/misc/routeSearches';
import { directoryListingOptions } from '#/server/Files/queries';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute( '/IDEv2/$env/$tenant_app/Page/AppStaticFiles' )( {
	component: () => <Files location='App' />,
	validateSearch: FilesSearchSchema,
	search: {
		middlewares: [ FilesSearchMiddleware ]
	},
	head: () => ( { meta: [ { title: 'App Static Files' } ] } ),
	loaderDeps: ( { search } ) => search,
	context: ( { deps: { folderPath, ...rest }, context: { app, tenant, env } } ) => ( {
		directoryListingOptions: directoryListingOptions( {
			...rest,
			type: 'App',
			dir: folderPath.join( '/' ),
			app,
			tenant,
			env
		} )
	} )
} );