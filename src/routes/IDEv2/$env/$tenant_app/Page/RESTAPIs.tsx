import Inquire from '#/components/controls/Inquire';
import { RESTAPIsSearchSchema, RESTAPIsSearchMiddleware } from '#/misc/routeSearches';
import { infiniteRESTResourceQueryOptions } from '#/server/RESTAPIs/queries';
import { InquireSearchOptions } from '#/utilities/misc';
import { createFileRoute } from '@tanstack/react-router';
import clsx from 'clsx';

export const Route = createFileRoute( '/IDEv2/$env/$tenant_app/Page/RESTAPIs' )( {
	component: RESTAPIs,
	head: () => ( { meta: [ { title: 'REST APIs' } ] } ),
	validateSearch: RESTAPIsSearchSchema,
	loaderDeps: ( { search } ) => search,
	context: ( { deps } ) => ( {
		infiniteRESTResourceQueryOptions: infiniteRESTResourceQueryOptions( deps )
	} ),
	search: {
		middlewares: [ RESTAPIsSearchMiddleware ]
	}
} );

function RESTAPIs() {

	const navigate = Route.useNavigate();
	const search = Route.useSearch( InquireSearchOptions );
	const context = Route.useRouteContext();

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
			queryOptions={ context.infiniteRESTResourceQueryOptions }
			filterControls={ [ {
				type: 'Textbox',
				filterName: 'filter',
				title: 'Filter'
			} ] }
			columns={ [ {
				field: 'resourceName',
				header: 'Resource Name',
				headerClassName: 'w-1/4',
				cellClassName: 'w-1/4',
				sortable: true,
				sortColumn: 'resourceName'
			}, {
				field: 'description',
				header: 'Description',
				headerClassName: 'w-1/4',
				cellClassName: 'w-1/4',
				sortable: true,
				sortColumn: 'description'
			}, {
				id: 'HasGet',
				header: 'Get',
				headerClassName: 'w-1/20 *:justify-center',
				cellClassName: 'w-1/20 text-center',
				render: ( {
					hasGet,
					resourceName
				} ) => (
					<Route.Link
						to='/IDEv2/$env/$tenant_app/_EASYProcess/IDE/ProcessCanvas'
						search={ { Id: `${resourceName} Get` } }
					>
						<img
							alt='getcanvas'
							src='https://platform1.krisesystems.com/IDENoCode/Applications/15/icons/setting_gear.svg'
							className={ clsx( 'h-7.5 cursor-pointer', !hasGet && 'opacity-50' ) }
						/>
					</Route.Link>
				),
				sortable: true,
				sortColumn: 'hasGet'
			}, {
				id: 'HasDelete',
				header: 'Delete',
				headerClassName: 'w-1/20 *:justify-center',
				cellClassName: 'w-1/20 text-center',
				render: ( {
					hasDelete,
					resourceName
				} ) => (
					<Route.Link
						to='/IDEv2/$env/$tenant_app/_EASYProcess/IDE/ProcessCanvas'
						search={ { Id: `${ resourceName } Delete` } }
					>
						<img
							alt='deletecanvas'
							src='https://platform1.krisesystems.com/IDENoCode/Applications/15/icons/setting_gear.svg'
							className={ clsx( 'h-7.5 cursor-pointer', !hasDelete && 'opacity-50' ) }
						/>
					</Route.Link>
				),
				sortable: true,
				sortColumn: 'hasDelete'
			}, {
				id: 'HasPost',
				header: 'Post',
				headerClassName: 'w-1/20 *:justify-center',
				cellClassName: 'w-1/20 text-center',
				render: ( {
					hasPost,
					resourceName
				} ) => (
					<Route.Link
						to='/IDEv2/$env/$tenant_app/_EASYProcess/IDE/ProcessCanvas'
						search={ { Id: `${ resourceName } Post` } }
					>
						<img
							alt='postcanvas'
							src='https://platform1.krisesystems.com/IDENoCode/Applications/15/icons/setting_gear.svg'
							className={ clsx( 'h-7.5 cursor-pointer', !hasPost && 'opacity-50' ) }
						/>
					</Route.Link>
				),
				sortable: true,
				sortColumn: 'hasPost'
			}, {
				id: 'HasPut',
				header: 'Put',
				headerClassName: 'w-1/20 *:justify-center',
				cellClassName: 'w-1/20 text-center',
				render: ( {
					hasPut,
					resourceName
				} ) => (
					<Route.Link
						to='/IDEv2/$env/$tenant_app/_EASYProcess/IDE/ProcessCanvas'
						search={ { Id: `${ resourceName } Put` } }
					>
						<img
							alt='putcanvas'
							src='https://platform1.krisesystems.com/IDENoCode/Applications/15/icons/setting_gear.svg'
							className={ clsx( 'h-7.5 cursor-pointer', !hasPut && 'opacity-50' ) }
						/>
					</Route.Link>
				),
				sortable: true,
				sortColumn: 'hasPut'
			} ] }
		/>
	);

}