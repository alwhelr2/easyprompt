import Application from '#/components/Application';
import { ApplicationsSearchSchema, ApplicationsSearchMiddleware } from '#/misc/routeSearches';
import { applicationsQueryOptions } from '#/server/Applications/queries';
import { useQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute( '/IDEv2/$env/$tenant_app/Page/Applications' )( {
	component: Applications,
	head: () => ( { meta: [ { title: 'Applications' } ] } ),
	validateSearch: ApplicationsSearchSchema,
	loaderDeps: ( { search } ) => search,
	context: () => ( {
		applicationsQueryOptions: applicationsQueryOptions
	} ),
	search: {
		middlewares: [ ApplicationsSearchMiddleware ]
	}
} )

function Applications() {

	const { applicationsQueryOptions, ...envTenant } = Route.useRouteContext( {
		select: ( { applicationsQueryOptions, env, tenant } ) => ( { applicationsQueryOptions, env, tenant } ) 
	} );
	const { data: apps } = useQuery( applicationsQueryOptions );

	return (
		<div>
			<p className='tracking-[1.25px] font-semibold text-2xl border-b-4 border-[lightgray] mb-4'>My Apps</p>
			<div className='grid grid-cols-[repeat(auto-fill,450px)] gap-y-8 gap-x-25 justify-center'>
				{ apps?.map( ( app ) => (
					<Application
						{ ...app }
						{ ...envTenant }
						key={ app.id }
					/>
				) ) }
			</div>
		</div>
	);

};