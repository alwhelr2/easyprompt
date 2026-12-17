import { createFileRoute } from '@tanstack/react-router';
import Files from '#/components/layout/Files';
import { directoryListingOptions } from '#/server/Files/queries';
import { FilesSearchMiddleware, FilesSearchSchema } from '#/misc/routeSearches';

export const Route = createFileRoute( '/IDEv2/$env/$tenant_app/Page/WebStaticFiles' )( {
	component: () => <Files location='Web' />,
	validateSearch: FilesSearchSchema,
	search: {
		middlewares: [ FilesSearchMiddleware ]
	},
	head: () => ( { meta: [ { title: 'Web Static Files' } ] } ),
	loaderDeps: ( { search } ) => search,
	context: ( { deps: { folderPath, ...rest }, context: { app, tenant, env } } ) => ( {
		directoryListingOptions: directoryListingOptions( {
			...rest,
			type: 'Web',
			dir: folderPath.join( '/' ),
			app,
			tenant,
			env
		} )
	} )
} );
