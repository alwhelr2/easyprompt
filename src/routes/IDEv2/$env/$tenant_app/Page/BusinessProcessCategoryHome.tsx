import { BusinessProcessCategoryHomeSearchMiddleware, BusinessProcessCategoryHomeSearchSchema } from '#/misc/routeSearches';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute( '/IDEv2/$env/$tenant_app/Page/BusinessProcessCategoryHome' )( {
	component: BusinessProcessCategoryHome,
	head: () => ( { meta: [ { title: 'Business Process Category Home' } ] } ),
	validateSearch: BusinessProcessCategoryHomeSearchSchema,
	loaderDeps: ( { search } ) => search,
	context: () => ( {} ),
	search: {
		middlewares: [ BusinessProcessCategoryHomeSearchMiddleware ]
	}
} );

function BusinessProcessCategoryHome() {

	const search = Route.useSearch();

	return (
		<div>Business Process Category: { search.filters.categoryCodeId }</div>
	);

}