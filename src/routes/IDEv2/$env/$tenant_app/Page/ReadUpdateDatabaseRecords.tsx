import Inquire from '#/components/controls/Inquire';
import { ReadUpdateDatabaseRecordsSearchMiddleware, ReadUpdateDatabaseRecordsSearchSchema } from '#/misc/routeSearches';
import { infiniteTableRecordsQueryOptions } from '#/server/Database/queries';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute( '/IDEv2/$env/$tenant_app/Page/ReadUpdateDatabaseRecords' )( {
	component: ReadUpdateDatabaseRecords,
	head: () => ( { meta: [ { title: 'Read/Update Database Records' } ] } ),
	validateSearch: ReadUpdateDatabaseRecordsSearchSchema,
	loaderDeps: ( { search } ) => search,
	context: ( { deps } ) => ( {
		infiniteTableRecordsQueryOptions: infiniteTableRecordsQueryOptions( deps )
	} ),
	search: {
		middlewares: [ ReadUpdateDatabaseRecordsSearchMiddleware ]
	}
} );

function ReadUpdateDatabaseRecords() {

	const context = Route.useRouteContext();
	const search = Route.useSearch();
	const navigate = Route.useNavigate();

	return (
		<Inquire
			{ ...search }
			filterControls={ [ {
				type: 'Dropdown',
				title: 'Instance',
				filterName: 'instance',
				options: [ {
					label: 'Application',
					value: 'Application'
				} ]
			}, {
				type: 'Dropdown',
				title: 'Table Path',
				filterName: 'tablePath'
			}, {
				type: 'Textbox',
				title: 'Table Name',
				filterName: 'tableName'
			} ] }
			onFilter={ ( filters ) =>
				navigate( {
					to: '.',
					search: ( prev ) => ( {
						...prev,
						filters
					} )
				} )
			}
			queryOptions={ context.infiniteTableRecordsQueryOptions }
		/>
	);

}