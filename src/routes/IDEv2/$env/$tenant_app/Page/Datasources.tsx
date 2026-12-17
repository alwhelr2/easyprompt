import Inquire from '#/components/controls/Inquire';
import { DatasourcesSearchMiddleware, DatasourcesSearchSchema } from '#/misc/routeSearches';
import { infiniteDatasourceQueryOptions } from '#/server/Datasources/queries';
import { availableForCheckout, getSCMAction, getSCMLink, InquireSearchOptions } from '#/utilities/misc';
import { createFileRoute } from '@tanstack/react-router';
import clsx from 'clsx';

export const Route = createFileRoute( '/IDEv2/$env/$tenant_app/Page/Datasources' )( {
	component: Datasources,
	head: () => ( { meta: [ { title: 'Datasources' } ] } ),
	validateSearch: DatasourcesSearchSchema,
	loaderDeps: ( { search } ) => search,
	context: ( { deps } ) => ( {
		infiniteDatasourceQueryOptions: infiniteDatasourceQueryOptions( deps )
	} ),
	search: {
		middlewares: [ DatasourcesSearchMiddleware ]
	}
} );

function Datasources() {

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
			queryOptions={ context.infiniteDatasourceQueryOptions }
			filterControls={ [ {
				type: 'Textbox',
				filterName: 'filter',
				title: 'Filter'
			} ] }
			columns={ [ {
				field: 'gridName',
				header: 'Grid Name',
				headerClassName: 'w-1/10',
				cellClassName: 'w-1/10',
				sortable: true,
				sortColumn: 'GridName'
			}, {
				field: 'gridDescription',
				header: 'Grid Description',
				headerClassName: 'w-1/10',
				cellClassName: 'w-1/10',
				sortable: true,
				sortColumn: 'GridDescription'
			}, {
				field: 'connectionInstance',
				header: 'Connection Instance',
				headerClassName: 'w-1/10',
				cellClassName: 'w-1/10',
				sortable: true,
				sortColumn: 'ConnectionInstance'
			}, {
				field: 'tableName',
				header: 'Table Name',
				headerClassName: 'w-1/10',
				cellClassName: 'w-1/10',
				sortable: true,
				sortColumn: 'TableName'
			}, {
				field: 'defaultSortColumn',
				header: 'Default Sort Column',
				headerClassName: 'w-1/10',
				cellClassName: 'w-1/10',
				sortable: true,
				sortColumn: 'DefaultSortColumn'
			}, {
				field: 'defaultSortOrder',
				header: 'Default Sort Order',
				headerClassName: 'w-1/10',
				cellClassName: 'w-1/10',
				sortable: true,
				sortColumn: 'DefaultSortOrder'
			}, {
				field: 'pageName',
				header: 'Page Name',
				headerClassName: 'w-1/10',
				cellClassName: 'w-1/10',
				sortable: true,
				sortColumn: 'PageName'
			}, {
				field: 'pageTitle',
				header: 'Page Title',
				headerClassName: 'w-1/10',
				cellClassName: 'w-1/10',
				sortable: true,
				sortColumn: 'PageTitle'
			}, {
				id: 'scmLink',
				header: '',
				render: ( {
					gridId,
					checkoutBy,
					currentPath,
					projectId,
					projectName
				} ) => (
					<Route.Link
						to='/IDEv2/$env/$tenant_app/Page/DatasourceDesigner'
						search={ { DatasourceId: gridId } }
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
				),
				headerClassName: 'w-1/10',
				cellClassName: 'w-1/10'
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
				headerClassName: 'w-1/10',
				cellClassName: 'w-1/10'
			} ] }
		/>
	);

}