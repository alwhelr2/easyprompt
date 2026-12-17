import Button from '#/components/controls/Button';
import Dropdown from '#/components/controls/Dropdown';
import Switch from '#/components/controls/Switch';
import Tag from '#/components/layout/Tag';
import { QuickLinks } from '#/constants/misc';
import { createFileRoute } from '@tanstack/react-router';
import { RotateCw } from 'lucide-react';
import clsx from 'clsx';
import { queryOptions, useInfiniteQuery, useQuery } from '@tanstack/react-query';
import {
	infiniteProjectQueryOptions,
	projectHistoryQueryOptions,
	projectObjectsQueryOptions
} from '#/server/Projects/queries';
import ProjectObjects from '#/components/projects/ProjectObjects';
import ProjectHistory from '#/components/projects/ProjectHistory';
import ProjectActions from '#/components/projects/ProjectActions';
import { InquireSearchOptions, updateFilter } from '#/utilities/misc';
import Loading from '#/components/Loading';
import { ProjectsSearchMiddleware, ProjectsSearchSchema } from '#/misc/routeSearches';

export const Route = createFileRoute( '/IDEv2/$env/$tenant_app/Page/Projects' )( {
	component: Projects,
	head: () => ( { meta: [ { title: 'Projects' } ] } ),
	validateSearch: ProjectsSearchSchema,
	loaderDeps: ( { search } ) => search,
	context: ( {
		deps
	} ) => ( {
		infiniteProjectQueryOptions: infiniteProjectQueryOptions( {
			...deps,
			filters: { ...deps.filters, projectId: '' }
		} ),
		projectObjectsQueryOptions: queryOptions( {
			...projectObjectsQueryOptions( { projectId: deps.filters.projectId } ),
			enabled: !!deps.filters.projectId
		} ),
		projectHistoryQueryOptions: queryOptions( {
			...projectHistoryQueryOptions( { projectId: deps.filters.projectId } ),
			enabled: !!deps.filters.projectId
		} )
	} ),
	search: {
		middlewares: [ ProjectsSearchMiddleware ]
	}
} );

function Projects() {

	const {
		filters: { projectId, includeFinishedProjects }
	} = Route.useSearch( InquireSearchOptions );
	const navigate = Route.useNavigate();
	const { infiniteProjectQueryOptions, projectHistoryQueryOptions, projectObjectsQueryOptions } =
		Route.useRouteContext();
	const { data: projectData, isFetched: projectsFetched } = useInfiniteQuery(
		infiniteProjectQueryOptions
	);
	const { data: projectObjects, isFetched: projectObjectsFetched } = useQuery(
		projectObjectsQueryOptions
	);
	const { data: projectHistory, isFetched: projectHistoryFetched } = useQuery(
		projectHistoryQueryOptions
	);
	const records = projectData?.pages.flatMap( ( { items: records } ) => records ) ?? [];
	const foundProject = records.find( ( { projectId: pId } ) => projectId === pId );

	return (
		<div className='flex'>
			<div className='grow flex-col'>
				<div className='flex flex-col justify-between content-center'>
					<div className='flex gap-2 items-center whitespace-nowrap flex-wrap'>
						<Tag>Project:</Tag>
						<Dropdown
							options={ records.map( ( { name, projectId, currentLocation } ) => ( {
								label: `${ projectId } - ${ name } (${ currentLocation })`,
								value: projectId!
							} ) ) }
							value={ projectId }
							className='top-[-2.5px] w-50'
							name='SelectedProject'
							onChange={ ( e ) =>
								updateFilter( {
									key: 'projectId',
									value: e.target.value,
									navigate
								} )
							}
						/>
						<Button>+</Button>
						<Button>New Task</Button>
						<Button className='flex! items-center'>
							<RotateCw size={ 14 } className='inline-block relative left-[-2.5px]' />
							Refresh
						</Button>
						<span className='link'>View Project Tasks</span>
						<span className='link'>Edit Project</span>
					</div>
					<div className='flex'>
						<Switch
							checked={ includeFinishedProjects === 'True' }
							onChange={ ( e ) =>
								updateFilter( {
									key: 'includeFinishedProjects',
									value: e.target.checked ? 'True' : 'False',
									navigate
								} )
							}
							className='ml-20.5'
							name='ShowFinishedProjects'
							title='Show Finished Projects'
						/>
					</div>
					{ projectId &&
						( projectObjectsFetched && projectHistoryFetched ? (
							<>
								<ProjectHistory history={ projectHistory ?? [] } />
								<ProjectObjects projectObjects={ projectObjects ?? [] } />
							</>
						) : (
							<div className='text-center'>
								<img className='m-8' src='/EP_Loading.gif' />
							</div>
						) ) }
				</div>
			</div>
			<div className='flex flex-col gap-4 m-4'>
				{ projectId &&
					( projectsFetched && foundProject ? (
						<ProjectActions project={ foundProject } projectObjects={ projectObjects ?? [] } />
					) : (
						<div className='text-center'>
							<Loading />
						</div>
					) ) }
				<h4>Quick Links</h4>
				<table>
					<tbody className='p-1.25 border border-[rgb(230,234,238)] flex flex-col'>
						{ QuickLinks.map( ( link, i ) => (
							<tr key={ typeof link === 'string' ? link : link.link }>
								<td className='w-full flex h-10 whitespace-nowrap'>
									{ typeof link === 'string' ? (
										<span
											className={ clsx(
												'link p-2.5 w-full flex items-center border border-transparent hover:border-[#17A2B8] hover:bg-[#F8F8F8]',
												i < QuickLinks.length - 1 && 'border-b-[#E6EAEE]'
											) }
										>
											{ link }
										</span>
									) : (
										<Route.Link
											className='p-2.5 w-full flex items-center border border-transparent hover:border-[#17A2B8] hover:bg-[#F8F8F8] border-b-[#E6EAEE]'
											to={ '/IDEv2/$env/$tenant_app/Page/' + link.link }
										>
											{ link.text }
										</Route.Link>
									) }
								</td>
							</tr>
						) ) }
					</tbody>
				</table>
			</div>
		</div>
	);

}