import Inquire from '#/components/controls/Inquire';
import { NameValueCollectionsSearchSchema, NameValueCollectionsSearchMiddleware } from '#/misc/routeSearches';
import { infiniteNameValueQueryOptions } from '#/server/NameValueCollection/queries';
import { availableForCheckout, getSCMAction, getSCMLink, InquireSearchOptions } from '#/utilities/misc';
import { createFileRoute } from '@tanstack/react-router';
import clsx from 'clsx';

export const Route = createFileRoute( '/IDEv2/$env/$tenant_app/Page/NameValueCollections' )( {
	component: NameValueCollections,
	head: () => ( { meta: [ { title: 'Name Value Collections' } ] } ),
	validateSearch: NameValueCollectionsSearchSchema,
	loaderDeps: ( { search } ) => search,
	context: ( { deps } ) => ( {
		infiniteNameValueQueryOptions: infiniteNameValueQueryOptions( deps )
	} ),
	search: {
		middlewares: [ NameValueCollectionsSearchMiddleware ]
	}
} );

function NameValueCollections() {

	const navigate = Route.useNavigate();
	const search = Route.useSearch( InquireSearchOptions );
	const context = Route.useRouteContext();
	const { env } = Route.useParams();

	return (
		<Inquire
			{ ...search }
			onFilter={ ( filters ) =>
				navigate( {
					to: '.',
					search: ( prev ) => ( {
						...prev,
						filters
					} )
				} )
			}
			queryOptions={ context.infiniteNameValueQueryOptions }
			filterControls={ [ {
				type: 'Textbox',
				filterName: 'filter',
				title: 'Filter'
			} ] }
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
					name,
					checkoutBy,
					currentPath,
					projectId,
					projectName
				} ) => (
					<Route.Link
						to='/IDEv2/$env/$tenant_app/Page/NVCHome'
						search={ {
							filters: {
								name,
								filter: ''
							}
						} }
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
				)
			} ] }
		/>
	);

}