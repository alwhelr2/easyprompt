import Inquire from '#/components/controls/Inquire';
import { TasksSearchSchema, TasksSearchMiddleware } from '#/misc/routeSearches';
import { infiniteTaskQueryOptions } from '#/server/Projects/queries';
import { InquireSearchOptions } from '#/utilities/misc';
import { createFileRoute } from '@tanstack/react-router';
import clsx from 'clsx';

export const Route = createFileRoute( '/IDEv2/$env/$tenant_app/Page/Tasks' )( {
	component: Tasks,
	head: () => ( { meta: [ { title: 'Tasks' } ] } ),
	validateSearch: TasksSearchSchema,
	loaderDeps: ( { search } ) => search,
	context: ( { deps } ) => ( {
		infiniteTaskQueryOptions: infiniteTaskQueryOptions( deps )
	} ),
	search: {
		middlewares: [ TasksSearchMiddleware ]
	}
} );

function Tasks() {

	const navigate = Route.useNavigate();
	const search = Route.useSearch( InquireSearchOptions );
	const context = Route.useRouteContext();

	return (
		<Inquire
			{ ...search }
			includePageSizeDropdown={ false }
			onFilter={ ( filters ) =>
				navigate( {
					to: '.',
					search: ( prev ) => ( {
						...prev,
						filters
					} )
				} )
			}
			queryOptions={ context.infiniteTaskQueryOptions }
			columns={ [ {
				field: 'taskNumber',
				header: 'Task Number',
				headerClassName: 'w-1/10',
				cellClassName: 'w-1/10',
				sortable: true,
				sortColumn: 'TaskNumber'
			}, {
				field: 'taskName',
				header: 'Task Name',
				headerClassName: 'w-1/10',
				cellClassName: ( { highPriority } ) =>
					clsx( 'w-1/10', highPriority === 'True' && 'text-red-600' ),
				sortable: true,
				sortColumn: 'TaskName'
			}, {
				field: 'jobName',
				header: 'Job Name',
				headerClassName: 'w-1/10',
				cellClassName: 'w-1/10',
				sortable: true,
				sortColumn: 'Name'
			}, {
				field: 'createdBy',
				header: 'Created By',
				headerClassName: 'w-1/10',
				cellClassName: 'w-1/10',
				sortable: true,
				sortColumn: 'CreatedBy'
			}, {
				field: 'createdOn',
				header: 'Submitted On',
				headerClassName: 'w-1/10',
				cellClassName: 'w-1/10',
				sortable: true,
				sortColumn: 'CreatedOn'
			}, {
				field: 'updatedOn',
				header: 'Updated On',
				headerClassName: 'w-1/10',
				cellClassName: 'w-1/10',
				sortable: true,
				sortColumn: 'UpdatedOn'
			}, {
				field: 'assignedTo',
				header: 'Assigned To',
				headerClassName: 'w-1/10',
				cellClassName: 'w-1/10',
				sortable: true,
				sortColumn: 'AssignedTo'
			}, {
				field: 'type',
				header: 'Type',
				headerClassName: 'w-1/10',
				cellClassName: 'w-1/10',
				sortable: true,
				sortColumn: 'Type'
			}, {
				field: 'status',
				header: 'Status',
				headerClassName: 'w-1/10',
				cellClassName: 'w-1/10',
				sortable: true,
				sortColumn: 'Status'
			}, {
				id: 'priority',
				header: 'Priority',
				headerClassName: 'w-1/10',
				cellClassName: 'w-1/10',
				render: ( {
					priority
				} ) => ( priority === -1 ? <></> : priority ),
				sortable: true,
				sortColumn: 'Priority'
			} ] }
		/>
	);

}