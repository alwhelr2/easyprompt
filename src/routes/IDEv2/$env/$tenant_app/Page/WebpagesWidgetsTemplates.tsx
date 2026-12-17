import Inquire from '#/components/controls/Inquire';
import Tag from '#/components/layout/Tag';
import { WebpagesWidgetsAndTemplatesSearchSchema, WebpagesWidgetsAndTemplatesSearchMiddleware } from '#/misc/routeSearches';
import { infiniteLowCodeViewsQueryOptions } from '#/server/Views/queries';
import { getSCMLink, availableForCheckout, getSCMAction, InquireSearchOptions } from '#/utilities/misc';
import { createFileRoute } from '@tanstack/react-router';
import clsx from 'clsx';

export const Route = createFileRoute( '/IDEv2/$env/$tenant_app/Page/WebpagesWidgetsTemplates' )( {
	component: LowCodeViews,
	head: () => ( { meta: [ { title: 'Webpages / Widgets / Templates' } ] } ),
	validateSearch: WebpagesWidgetsAndTemplatesSearchSchema,
	loaderDeps: ( { search } ) => search,
	context: ( { deps } ) => ( {
		infiniteLowCodeViewsQueryOptions: infiniteLowCodeViewsQueryOptions( deps )
	} ),
	search: {
		middlewares: [ WebpagesWidgetsAndTemplatesSearchMiddleware ]
	}
} );

function LowCodeViews() {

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
			queryOptions={ context.infiniteLowCodeViewsQueryOptions }
			filterControls={ [ {
				type: 'Dropdown',
				filterName: 'designMode',
				title: 'Design Mode',
				options: [ {
					label: 'Low-Code',
					value: 'Low-Code'
				}, {
					label: 'No-Code',
					value: 'No-Code'
				} ]
			}, {
				type: 'Dropdown',
				filterName: 'template',
				title: 'Template',
				options: [ {
					label: 'With Template',
					value: 'With'
				}, {
					label: 'Without Template',
					value: 'Without'
				} ]
			}, {
				type: 'Textbox',
				filterName: 'filter',
				title: 'Filter'
			} ] }
			columns={ [ {
				id: 'viewName',
				header: 'Name',
				headerClassName: 'w-1/5',
				cellClassName: 'w-1/5',
				render: ( {
					noCode, viewName
				} ) => (
					<span className='whitespace-nowrap'>
						<Tag tagColor={ noCode?.toLowerCase() === 'true' ? 'Blue' : 'Red' } className='w-6 h-6 content-center mr-1'>
							{ noCode !== 'True' ? 'LC' : 'NC' }
						</Tag>
						{ viewName }
					</span>
				),
				sortable: true,
				sortColumn: 'ViewName'
			}, {
				field: 'uiType',
				header: 'UI Type',
				headerClassName: 'w-1/5',
				cellClassName: 'w-1/5',
				sortable: true,
				sortColumn: 'UIType'
			}, {
				field: 'description',
				header: 'Description',
				headerClassName: 'w-1/5',
				cellClassName: 'w-1/5',
				sortable: true,
				sortColumn: 'Description'
			}, {
				id: 'scmLink',
				header: '',
				render: ( {
					viewId,
					checkoutBy,
					currentPath,
					projectId,
					projectName
				} ) => (
					<Route.Link
						to='/IDEv2/$env/$tenant_app/_EASYProcess/IDE/MVCCanvas'
						search={ { Id: viewId } }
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