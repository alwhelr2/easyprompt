import Inquire from '#/components/controls/Inquire';
import Label from '#/components/controls/Label';
import Switch from '#/components/controls/Switch';
import Icon from '#/components/layout/Icon';
import Tag from '#/components/layout/Tag';
import { BatchJobsSearchMiddleware, BatchJobsSearchSchema } from '#/misc/routeSearches';
import { infiniteBatchJobQueryOptions } from '#/server/BatchJobs/queries';
import { availableForCheckout, getSCMAction, getSCMLink, InquireSearchOptions } from '#/utilities/misc';
import { createFileRoute } from '@tanstack/react-router';
import clsx from 'clsx';

export const Route = createFileRoute( '/IDEv2/$env/$tenant_app/Page/BatchJobs' )( {
	component: BatchJobs,
	head: () => ( { meta: [ { title: 'Batch Jobs' } ] } ),
	validateSearch: BatchJobsSearchSchema,
	loaderDeps: ( { search } ) => search,
	context: ( { deps } ) => ( {
		infiniteBatchJobQueryOptions: infiniteBatchJobQueryOptions( deps )
	} ),
	search: {
		middlewares: [ BatchJobsSearchMiddleware ]
	}
} );

function BatchJobs() {

	const navigate = Route.useNavigate();
	const search = Route.useSearch( InquireSearchOptions );
	const { infiniteBatchJobQueryOptions } = Route.useRouteContext( {
		select: ( { infiniteBatchJobQueryOptions } ) => ( { infiniteBatchJobQueryOptions } ) 
	} );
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
			queryOptions={ infiniteBatchJobQueryOptions }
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
				title: 'Name'
			} ] }
			columns={ [ {
				field: 'name',
				header: 'Name',
				sortable: true,
				sortColumn: 'bj."Name"',
				render: ( {
					designMode
				} ) => (
					<span className='whitespace-nowrap'>
						{ designMode && (
							<Tag tagColor='Red' className='w-6 h-6 content-center mr-1'>
								{ designMode === 'LowCode' ? 'LC' : 'NC' }
							</Tag>
						) }
						{ designMode }
					</span>
				),
				headerClassName: 'w-1/7 text-center!',
				cellClassName: 'w-1/7'
			}, {
				field: 'lastRunDateTime',
				header: 'Last Run Time',
				sortable: true,
				sortColumn: 'bj."LastRunDateTime"',
				headerClassName: 'w-1/7 text-center!',
				cellClassName: 'w-1/7 text-center'
			}, {
				id: 'enabled',
				header: 'Run On Schedule',
				sortable: true,
				sortColumn: 'bj."Enabled"',
				render: ( {
					enabled
				} ) => <Switch checked={ enabled === 'True' } className='mx-auto!' />,
				headerClassName: 'w-1/7 text-center!',
				cellClassName: 'w-1/7 text-center'
			}, {
				id: 'actions',
				header: 'Actions',
				render: () => (
					<div className='flex justify-evenly items-center gap-2.5'>
						<span title='Click to start the BatchJob' className='cursor-pointer inline-block'>
							<Icon type='Play' size={ 32 } className='fill-cyan stroke-0' />
						</span>
						<span title='Click to start the BatchJob' className='cursor-pointer inline-block'>
							<Icon type='Stop' size={ 48 } className='[&>rect]:fill-black stroke-2' />
						</span>
					</div>
				),
				headerClassName: 'w-1/7 text-center!',
				cellClassName: 'w-1/7 text-center'
			}, {
				id: 'schedule',
				header: 'Server',
				render: ( {
					appServerName
				} ) => (
					<>
						<Label title={ appServerName ?? '' }>{ appServerName }</Label>
						<div className='link'>Edit</div>
					</>
				),
				headerClassName: 'w-1/7 text-center!',
				cellClassName: 'w-1/7'
			}, {
				id: 'scmLink',
				header: '',
				render: ( {
					batchJobId,
					checkoutBy,
					currentPath,
					projectId,
					projectName
				} ) => (
					<Route.Link
						to='/IDEv2/$env/$tenant_app/_EASYProcess/IDE/ProcessCanvas'
						search={ { Id: batchJobId } }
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
				headerClassName: 'w-1/7',
				cellClassName: 'w-1/7'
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
				headerClassName: 'w-1/7',
				cellClassName: 'w-1/7'
			} ] }
			includePageSizeDropdown={ false }
		/>
	);

}