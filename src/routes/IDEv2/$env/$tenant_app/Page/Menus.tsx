import Inquire from '#/components/controls/Inquire';
import { MenusSearchMiddleware, MenusSearchSchema } from '#/misc/routeSearches';
import { infiniteMenuQueryOptions } from '#/server/Menus/queries';
import { availableForCheckout, getSCMAction, getSCMLink, InquireSearchOptions } from '#/utilities/misc';
import { createFileRoute } from '@tanstack/react-router';
import clsx from 'clsx';

export const Route = createFileRoute( '/IDEv2/$env/$tenant_app/Page/Menus' )( {
	component: Menus,
	head: () => ( { meta: [ { title: 'Menus' } ] } ),
	validateSearch: MenusSearchSchema,
	loaderDeps: ( { search } ) => search,
	context: ( { deps } ) => ( {
		infiniteMenuQueryOptions: infiniteMenuQueryOptions( deps )
	} ),
	search: {
		middlewares: [ MenusSearchMiddleware ]
	}
} );

function Menus() {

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
			queryOptions={ context.infiniteMenuQueryOptions }
			filterControls={ [ {
				type: 'Textbox',
				filterName: 'filter',
				title: 'Name / Description'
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
					checkoutBy,
					currentPath,
					projectId,
					projectName
				} ) => (
					<Route.Link to=".">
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
				headerClassName: 'w-1/4',
				cellClassName: 'w-1/4'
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