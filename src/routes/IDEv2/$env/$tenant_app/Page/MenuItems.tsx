import Inquire from '#/components/controls/Inquire';
import { MenuItemsSearchMiddleware, MenuItemsSearchSchema } from '#/misc/routeSearches';
import { infiniteMenuItemQueryOptions } from '#/server/Menus/queries';
import { getSCMLink, availableForCheckout, getSCMAction, InquireSearchOptions } from '#/utilities/misc';
import { createFileRoute } from '@tanstack/react-router';
import clsx from 'clsx';

export const Route = createFileRoute( '/IDEv2/$env/$tenant_app/Page/MenuItems' )( {
	component: MenuItems,
	head: () => ( { meta: [ { title: 'Menu Items' } ] } ),
	validateSearch: MenuItemsSearchSchema,
	loaderDeps: ( { search } ) => search,
	context: ( { deps } ) => ( {
		infiniteMenuItemQueryOptions: infiniteMenuItemQueryOptions( deps )
	} ),
	search: {
		middlewares: [ MenuItemsSearchMiddleware ]
	}
} );

function MenuItems() {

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
			queryOptions={ context.infiniteMenuItemQueryOptions }
			filterControls={ [ {
				type: 'Textbox',
				filterName: 'filter',
				title: 'Filter'
			} ] }
			columns={ [ {
				field: 'name',
				header: 'Name',
				headerClassName: 'w-1/7',
				cellClassName: 'w-1/7',
				sortable: true,
				sortColumn: 'Name'
			}, {
				field: 'description',
				header: 'Description',
				headerClassName: 'w-1/7',
				cellClassName: 'w-1/7',
				sortable: true,
				sortColumn: 'Description'
			}, {
				field: 'navigationUrl',
				header: 'NavigationUrl',
				headerClassName: 'w-1/7',
				cellClassName: 'w-1/7',
				sortable: true,
				sortColumn: 'NavigationUrl'
			}, {
				field: 'winAttribute',
				header: 'WinAttribute',
				headerClassName: 'w-1/7',
				cellClassName: 'w-1/7',
				sortable: true,
				sortColumn: 'WinAttribute'
			}, {
				field: 'target',
				header: 'Target',
				headerClassName: 'w-1/7',
				cellClassName: 'w-1/7',
				sortable: true,
				sortColumn: 'Target'
			}, {
				id: 'scmLink',
				header: '',
				render: ( {
					checkoutBy,
					currentPath,
					projectId,
					projectName
				} ) => (
					<Route.Link to='.'>
						{ getSCMLink( {
							checkoutBy,
							currentPath,
							env,
							projectId,
							projectName,
							userId: 'Adrian_Rel'
						} ) }
					</Route.Link>
				),
				headerClassName: 'w-1/7',
				cellClassName: 'w-1/7'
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
				headerClassName: 'w-1/7',
				cellClassName: 'w-1/7'
			} ] }
		/>
	);

}