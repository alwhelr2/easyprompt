import Inquire from '#/components/controls/Inquire';
import ProjectHistory from '#/components/projects/ProjectHistory';
import Loading from '#/components/Loading';
import { infiniteProjectQueryOptions, projectHistoryQueryOptions } from '#/server/Projects/queries';
import { Markdown } from '@tanstack/markdown/react';
import { useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { Suspense } from 'react';
import { ProjectsHistorySearchMiddleware, ProjectsHistorySearchSchema } from '#/misc/routeSearches';
import { InquireSearchOptions } from '#/utilities/misc';

type ProjectsHistoryWidgetProps = {
	projectId: string;
};

function ProjectsHistoryWidget( { projectId }: ProjectsHistoryWidgetProps ) {

	const { data: history } = useSuspenseQuery( projectHistoryQueryOptions( { projectId } ) );
	return <ProjectHistory history={ history ?? [] } />;

}

export const Route = createFileRoute( '/IDEv2/$env/$tenant_app/Page/ProjectsHistory' )( {
	component: ProjectsHistory,
	head: () => ( { meta: [ { title: 'Projects History' } ] } ),
	validateSearch: ProjectsHistorySearchSchema,
	loaderDeps: ( { search } ) => search,
	context: ( { deps } ) => ( {
		infiniteProjectQueryOptions: infiniteProjectQueryOptions( deps )
	} ),
	search: {
		middlewares: [ ProjectsHistorySearchMiddleware ]
	}
} );

function ProjectsHistory() {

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
			queryOptions={ context.infiniteProjectQueryOptions }
			filterControls={ [ {
				type: 'Textbox',
				filterName: 'filter',
				title: 'Project Id / Name / Description'
			}, {
				type: 'Textbox',
				filterName: 'objectName',
				title: 'Project Object'
			}, {
				type: 'Dropdown',
				filterName: 'currentEnv',
				options: [ {
					label: 'DV', value: 'DV'
				}, {
					label: 'QA', value: 'QA'
				}, {
					label: 'PD', value: 'PD'
				} ],
				title: 'Current Environment'
			} ] }
			columns={ [ {
				id: 'projectId',
				header: 'ProjectId',
				headerClassName: 'w-3/25',
				cellClassName: 'w-3/25',
				sortable: true,
				sortColumn: 'projectId',
				render: ( { projectId, matchedObjects } ) => (
					<div>
						<div>{ projectId }</div>
						<div>{ matchedObjects.map( ( { objectName, objectType } ) => <div title={ objectType } className='bg-[#0B5ED7] text-white px-2 py-1 m-0.5 inline-block rounded-sm cursor-default'>{ objectName }</div> ) }</div>
					</div>
				)
			}, {
				field: 'name',
				header: 'Name',
				headerClassName: 'w-3/25',
				cellClassName: 'w-3/25',
				sortable: true,
				sortColumn: 'name'
			}, {
				id: 'description',
				header: 'Description',
				headerClassName: 'w-3/25',
				cellClassName: 'w-3/25',
				sortable: true,
				sortColumn: 'description',
				render: ( {
					description
				} ) => ( description ? <Markdown allowHtml>{ description }</Markdown> : <></> )
			},{
				field: 'datePromotedToPD',
				header: 'Date Promoted to PD',
				headerClassName: 'w-3/25',
				cellClassName: 'w-3/25',
				sortable: true,
				sortColumn: 'datePromotedToPD'
			}, {
				id: 'actionText',
				header: '',
				headerClassName: 'w-3/25',
				cellClassName: 'w-3/25 text-center whitespace-nowrap',
				render: () => <Route.Link to='.'>Edit</Route.Link>
			}, {
				id: 'history',
				header: 'History',
				headerClassName: 'w-13/25',
				cellClassName: 'w-13/25',
				render: ( {
					projectId
				} ) =>
					projectId ? (
						<Suspense fallback={ <Loading /> }>
							<ProjectsHistoryWidget projectId={ projectId } />
						</Suspense>
					) : (
						<></>
					)
			} ] }
		/>
	);

}