import Inquire from '#/components/controls/Inquire';
import Tag from '#/components/layout/Tag';
import { MethodsSearchSchema, MethodsSearchMiddleware } from '#/misc/routeSearches';
import { infiniteLowCodeMethodsQueryOptions } from '#/server/Methods/queries';
import { availableForCheckout, getSCMAction, getSCMLink, InquireSearchOptions } from '#/utilities/misc';
import { createFileRoute } from '@tanstack/react-router';
import clsx from 'clsx';

export const Route = createFileRoute( '/IDEv2/$env/$tenant_app/Page/Methods' )( {
	component: Methods,
	head: () => ( { meta: [ { title: 'Methods' } ] } ),
	validateSearch: MethodsSearchSchema,
	loaderDeps: ( { search } ) => search,
	context: ( { deps } ) => ( {
		infiniteLowCodeMethodsQueryOptions: infiniteLowCodeMethodsQueryOptions( deps )
	} ),
	search: {
		middlewares: [ MethodsSearchMiddleware ]
	}
} );

function Methods() {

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
			queryOptions={ context.infiniteLowCodeMethodsQueryOptions }
			filterControls={ [ {
				type: 'Dropdown',
				filterName: 'designMode',
				title: 'Design Mode',
				options: [ {
					label: 'Low-Code',
					value: 'LowCode'
				}, {
					label: 'No-Code',
					value: 'NoCode'
				} ]
			}, {
				type: 'Textbox',
				filterName: 'filter',
				title: 'Filter'
			} ] }
			columns={ [ {
				field: 'methodName',
				header: 'Method Name',
				headerClassName: 'w-1/5',
				cellClassName: 'w-1/5',
				render: ( {
					designMode
				} ) => (
					<span className='whitespace-nowrap'>
						{ designMode && (
							<Tag tagColor={ designMode === 'LowCode' ? 'Red' : 'Blue' } className='w-6 h-6 content-center mr-1'>
								{ designMode === 'LowCode' ? 'LC' : 'NC' }
							</Tag>
						) }
						{ designMode }
					</span>
				),
				sortable: true,
				sortColumn: 'MethodName'
			}, {
				field: 'methodDescription',
				header: 'Description',
				headerClassName: 'w-1/5',
				cellClassName: 'w-1/5',
				sortable: true,
				sortColumn: 'MethodDescription'
			}, {
				id: 'scmLink',
				header: '',
				render: ( {
					methodId,
					checkoutBy,
					currentPath,
					projectId,
					projectName
				} ) =>
					methodId ? (
						<Route.Link
							to='/IDEv2/$env/$tenant_app/_EASYProcess/IDE/ProcessCanvas'
							search={ { Id: methodId } }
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
					) : (
						<></>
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