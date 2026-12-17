import Button from '#/components/controls/Button';
import Inquire from '#/components/controls/Inquire';
import { JobsSearchSchema, JobsSearchMiddleware } from '#/misc/routeSearches';
import { infiniteJobQueryOptions } from '#/server/Projects/queries';
import { InquireSearchOptions } from '#/utilities/misc';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute( '/IDEv2/$env/$tenant_app/Page/Jobs' )( {
	component: Jobs,
	head: () => ( { meta: [ { title: 'Jobs' } ] } ),
	validateSearch: JobsSearchSchema,
	loaderDeps: ( { search } ) => search,
	context: ( { deps } ) => ( {
		infiniteJobQueryOptions: infiniteJobQueryOptions( deps )
	} ),
	search: {
		middlewares: [ JobsSearchMiddleware ]
	}
} );

function Jobs() {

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
			queryOptions={ context.infiniteJobQueryOptions }
			filterControls={ [ {
				type: 'Switch',
				filterName: 'archive',
				title: 'Show Archive?'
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
				render: () => <Button>Edit</Button>,
				headerClassName: 'w-1/4',
				cellClassName: 'w-1/4'
			}, {
				id: 'scmAction',
				header: '',
				render: ( {
					archived
				} ) => <Button>{ archived === 'False' ? 'Archive' : 'Unarchive' }</Button>,
				headerClassName: 'w-1/4',
				cellClassName: 'w-1/4'
			} ] }
		/>
	);

}