import Inquire from '#/components/controls/Inquire';
import SelectProject from '#/components/modals/SelectProject';
import { useModal } from '#/contexts/ModalContext';
import { BusinessProcessesSearchMiddleware, BusinessProcessesSearchSchema } from '#/misc/routeSearches';
import { getBusinessProcessCategories } from '#/server/BusinessProcesses/functions';
import { infiniteBusinessProcessQueryOptions } from '#/server/BusinessProcesses/queries';
import { availableForCheckout, getSCMAction, getSCMLink, InquireSearchOptions, tryCatch } from '#/utilities/misc';
import { queryOptions } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import clsx from 'clsx';

export const Route = createFileRoute( '/IDEv2/$env/$tenant_app/Page/BusinessProcesses' )( {
	component: BusinessProcesses,
	head: () => ( { meta: [ { title: 'Business Processes' } ] } ),
	validateSearch: BusinessProcessesSearchSchema,
	loaderDeps: ( { search } ) => search,
	context: ( { deps } ) => ( {
		infiniteBusinessProcessQueryOptions: infiniteBusinessProcessQueryOptions( deps )
	} ),
	search: {
		middlewares: [ BusinessProcessesSearchMiddleware ]
	}
} );

function BusinessProcesses() {

	const navigate = Route.useNavigate();
	const search = Route.useSearch( InquireSearchOptions );
	const context = Route.useRouteContext();
	const { env } = Route.useParams();
	const openModal = useModal();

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
			queryOptions={ context.infiniteBusinessProcessQueryOptions }
			filterControls={ [ {
				type: 'Textbox',
				filterName: 'filter',
				title: 'Name / Description'
			}, {
				type: 'Dropdown',
				filterName: 'category',
				queryOptions: queryOptions( {
					queryKey: [ 'bpcategories' ],
					queryFn: getBusinessProcessCategories,
					select: ( { items } ) =>
						items.map( ( { name, categoryCodeId: value } ) => ( { label: name ?? '', value } ) )
				} )
			} ] }
			columns={ [ {
				field: 'processName',
				header: 'Process Name',
				headerClassName: 'w-1/5',
				cellClassName: 'w-1/5',
				sortable: true,
				sortColumn: 'ProcessName'
			}, {
				field: 'processDescription',
				header: 'Process Description',
				headerClassName: 'w-1/5',
				cellClassName: 'w-1/5',
				sortable: true,
				sortColumn: 'ProcessDescription'
			}, {
				field: 'category',
				header: 'Category',
				headerClassName: 'w-1/5',
				cellClassName: 'w-1/5',
				sortable: true,
				sortColumn: 'Category'
			}, {
				id: 'scmLink',
				header: '',
				render: ( {
					processId,
					checkoutBy,
					currentPath,
					projectId,
					projectName
				} ) => (
					<Route.Link
						to='/IDEv2/$env/$tenant_app/Page/BusinessProcessHome'
						search={ { processId } }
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
				headerClassName: 'w-1/5',
				cellClassName: 'w-1/5'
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
						onClick={ async () =>
							tryCatch(
								openModal( SelectProject, {
									modalHeader: 'Add New Job',
									children: 'TEST'
								} )
							)
						}
						className={ clsx(
							availableForCheckout( { checkoutBy, currentPath, projectId, projectName } ) && 'link'
						) }
					>
						{ getSCMAction( { checkoutBy, currentPath, projectId, projectName } ) }
					</span>
				),
				headerClassName: 'w-1/5',
				cellClassName: 'w-1/5'
			} ] }
		/>
	);
}