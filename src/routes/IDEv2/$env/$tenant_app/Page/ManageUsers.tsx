import Inquire from '#/components/controls/Inquire';
import { ManageUsersSearchMiddleware, ManageUsersSearchSchema } from '#/misc/routeSearches';
import { infiniteUserQueryOptions } from '#/server/Auth/queries';
import { InquireSearchOptions } from '#/utilities/misc';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute( '/IDEv2/$env/$tenant_app/Page/ManageUsers' )( {
	component: ManageUsers,
	head: () => ( { meta: [ { title: 'Manage Users' } ] } ),
	validateSearch: ManageUsersSearchSchema,
	loaderDeps: ( { search } ) => search,
	context: ( { deps } ) => ( {
		infiniteUserQueryOptions: infiniteUserQueryOptions( deps )
	} ),
	search: {
		middlewares: [ ManageUsersSearchMiddleware ]
	}
} );

function ManageUsers() {

	const navigate = Route.useNavigate();
	const search = Route.useSearch( InquireSearchOptions );
	const context = Route.useRouteContext();

	return (
		<>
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
				queryOptions={ context.infiniteUserQueryOptions }
				filterControls={ [ {
					type: 'Textbox',
					title: 'User ID / Name / Email',
					filterName: 'filter'
				}, {
					type: 'Textbox',
					title: 'Authorization',
					filterName: 'auth'
				}, {
					type: 'Dropdown',
					title: 'Has Auth',
					filterName: 'hasAuth',
					options: [ {
						label: 'Yes',
						value: 'Yes'
					}, {
						label: 'No',
						value: 'No'
					} ]
				}, {
					type: 'Dropdown',
					title: 'Identity Provider',
					filterName: 'identityProvider',
					options: [ {
						label: 'EASYProcess',
						value: 'EASYProcess'
					} ]
				} ] }
				columns={ [ {
					field: 'userId',
					header: 'User ID',
					headerClassName: 'w-1/4',
					cellClassName: 'w-1/4',
					sortable: true,
					sortColumn: 'userId'
				}, {
					field: 'firstName',
					header: 'First Name',
					headerClassName: 'w-1/4',
					cellClassName: 'w-1/4',
					sortable: true,
					sortColumn: 'firstName'
				}, {
					field: 'lastName',
					header: 'Last Name',
					headerClassName: 'w-1/4',
					cellClassName: 'w-1/4',
					sortable: true,
					sortColumn: 'lastName'
				}, {
					field: 'authorizationType',
					header: 'Authorization',
					headerClassName: 'w-1/4',
					cellClassName: 'w-1/4',
					sortable: true,
					sortColumn: 'authorizationType'
				} ] }
			/>
		</>
	);

}