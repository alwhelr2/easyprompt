import { createFileRoute } from '@tanstack/react-router';
import Inquire from '#/components/controls/Inquire';
import { infiniteBusinessProcessCategoryQueryOptions } from '#/server/BusinessProcesses/queries';
import clsx from 'clsx';
import { availableForCheckout, getSCMAction, getSCMLink, InquireSearchOptions } from '#/utilities/misc';
import { BusinessProcessCategoryListSearchMiddleware, BusinessProcessCategoryListSearchSchema } from '#/misc/routeSearches';

export const Route = createFileRoute( '/IDEv2/$env/$tenant_app/Page/BusinessProcessCategoryList' )( {
	component: BusinessProcessCategoryList,
	head: () => ( { meta: [ { title: 'BP Categories' } ] } ),
	validateSearch: BusinessProcessCategoryListSearchSchema,
	loaderDeps: ( { search } ) => search,
	context: ( { deps } ) => ( {
		infiniteBusinessProcessCategoryQueryOptions: infiniteBusinessProcessCategoryQueryOptions( deps )
	} ),
	search: {
		middlewares: [ BusinessProcessCategoryListSearchMiddleware ]
	}
} );

function BusinessProcessCategoryList() {

	const search = Route.useSearch( InquireSearchOptions );
	const context = Route.useRouteContext();
	const { env } = Route.useParams();

	return (
		<Inquire
			{ ...search }
			queryOptions={ context.infiniteBusinessProcessCategoryQueryOptions }
			columns={ [ {
				field: 'name',
				header: 'Name',
				headerClassName: 'w-1/4',
				cellClassName: 'w-1/4',
				sortable: true,
				sortColumn: 'Name'
			}, {
				field: 'description',
				header: 'Description',
				headerClassName: 'w-1/4',
				cellClassName: 'w-1/4',
				sortable: true,
				sortColumn: 'Description'
			}, {
				id: 'scmLink',
				header: '',
				render: ( {
					categoryCodeId,
					checkoutBy,
					currentPath,
					projectId,
					projectName
				} ) => (
					<Route.Link
						to='/IDEv2/$env/$tenant_app/Page/BusinessProcessCategoryHome'
						search={ { filters: {
							categoryCodeId
						} } }
					>
						{ getSCMLink( {
							checkoutBy,
							currentPath,
							env,
							projectId,
							projectName,
							userId: 'Adrian_Rel'
						} ) }
					</Route.Link>
				)
			}, {
				id: 'scmAction',
				header: '',
				render: ( {
					checkoutBy,
					currentPath,
					projectId,
					projectName
				} ) => (
					<span
						className={ clsx(
							availableForCheckout( { checkoutBy, currentPath, projectId, projectName } ) && 'link'
						) }
					>
						{ getSCMAction( { checkoutBy, currentPath, projectId, projectName } ) }
					</span>
				),
				headerClassName: 'w-1/4',
				cellClassName: 'w-1/4'
			} ] }
		/>
	);

}