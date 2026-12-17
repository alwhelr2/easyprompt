import BPForm from '#/components/business_process/BPForm';
import BPObject from '#/components/business_process/BPObject';
import Label from '#/components/controls/Label';
import Icon from '#/components/layout/Icon';
import Loading from '#/components/Loading';
import { bpQueryOptions, bpFormQueryOptions, bpEntityQueryOptions, bpEmailQueryOptions, bpGroupQueryOptions } from '#/server/BusinessProcesses/queries';
import { useQuery } from '@tanstack/react-query';
import { createFileRoute, notFound } from '@tanstack/react-router';
import { Menu, DiagramFlowVertical } from 'lucide-react';
import * as z from 'zod';

export const Route = createFileRoute( '/IDEv2/$env/$tenant_app/Page/BusinessProcessHome' )( {
	component: BusinessProcessHome,
	validateSearch: z.object( {
		processId: z.string()
	} ),
	loaderDeps: ( { search } ) => search,
	context: ( {
		deps: { processId }
	} ) => ( {
		bpQueryOptions: bpQueryOptions( { filters: { processId } } ),
		bpFormQueryOptions: bpFormQueryOptions( { filters: { processId, searchText: '' } } ),
		bpEntityQueryOptions: bpEntityQueryOptions( { filters: { processId } } ),
		bpEmailQueryOptions: bpEmailQueryOptions( { filters: { processId } } )
	} ),
	loader: async ( { context } ) => {
		const [ bp ] = await context.queryClient.query( context.bpQueryOptions );
		if ( !bp )
			throw notFound( {
				data: 'Invalid business process!'
			} );
		return bp;
	},
	head: ( { loaderData } ) => ( { meta: [ { title: loaderData?.processName ? `${ loaderData.processName } - BP Home` : 'Business Process Home' } ] } )
} );

function BusinessProcessHome() {

	const bp = Route.useLoaderData();
	const { bpFormQueryOptions, bpEntityQueryOptions, bpEmailQueryOptions } = Route.useRouteContext( { select: ( {
		bpFormQueryOptions, bpEntityQueryOptions, bpEmailQueryOptions
	} ) => ( { bpFormQueryOptions, bpEntityQueryOptions, bpEmailQueryOptions } ) } );
	const { data: bpForms, isLoading: formsLoading } = useQuery( bpFormQueryOptions );
	const { data: bpEntities, isLoading: entitiesLoading } = useQuery( bpEntityQueryOptions );
	const { data: bpEmails, isLoading: emailsLoading } = useQuery( bpEmailQueryOptions );
	const { data: bpGroups, isLoading: groupsLoading } = useQuery( bpGroupQueryOptions( {
		filters: { workflowId: bp.workflowId }
	} ) );

	return (
		<div>
			<h2 className='font-semibold mb-6'>Business Process Home</h2>
			<div className='flex *:grow text-xl mb-6 max-sm:flex-col'>
				<Label className='w-fit' title='Process Name'>{ bp.processName }</Label>
				<Label className='w-fit' title='Process Description'>{ bp.processDescription }</Label>
				<Label className='w-fit' title='Category'>{ bp.category }</Label>
				<div className='flex items-center justify-end max-sm:justify-start'>
					<span title='Process Editor'>
						<Icon type='Edit' className='stroke-cyan cursor-pointer' onClick={ () => {} } size={ 42 } />
					</span>
					<Route.Link
						to={ `/IDEv2/$env/$tenant_app/Page/DatasourceDesigner` }
						search={ { DatasourceId: bp.wbdsId ?? '' } }
						title='Configure Workbench'
					>
						<Icon
							type='Table'
							className='stroke-cyan'
							size={ 42 }
						/>
					</Route.Link>
					<span
						className='inline-block cursor-pointer'
						title='Usage Editor'
					>
						<Icon type='Notes' onClick={ () => {} } className='stroke-[#8DD1DC]' size={ 42 } />
					</span>
					<Route.Link to='/IDEv2/$env/$tenant_app/_EASYProcess/IDE/WorkflowCanvasNoCode' search={ {
						workflowId: bp.workflowId!
					} } title='Workflow Canvas'>
						<DiagramFlowVertical
							className='stroke-cyan'
							size={ 42 }
						/>
					</Route.Link>
					<button popoverTarget='bpHomeMenu' className='cursor-pointer anchor-[--bp-home]'>
						<Menu
							className='stroke-cyan'
							size={ 42 }
						/>
					</button>
					<div popover='auto' id='bpHomeMenu' className='anchored-[--bp-home] popover-open:block'>
						<div className='flex flex-col border border-[#ccc] p-2.5 shadow-[0_2px_8px_rgba(0,0,0,0.15)] *:inline-block *:cursor-pointer *:text-base *:no-underline *:text-black *:p-1 rounded-md *:rounded-md *:transition-[background] *:duration-200 *:ease-in *:hover:bg-[#D4F5FA]'>
							<Route.Link to='.' search={ ( prev ) => prev }>Open New Request</Route.Link>
							<Route.Link to='/$env/$tenant_app/Page/BPWorkbench' target='_blank' search={ { processId: bp.processId } }>Open BP Workbench</Route.Link>
							<span>Copy New Request Link</span>
							<span>Copy BP Workbench Link</span>
						</div>
					</div>
				</div>
			</div>
			<section className='flex flex-wrap mb-6'>
				<div className='bg-[#293042] text-white w-full px-2.5'>
					<div className='m-1 float-left'>Forms</div>
					<div className='m-1 float-right cursor-pointer'>+</div>
				</div>
			</section>
			<section className='mb-6'>{ formsLoading ? <Loading className='mx-auto block m-2' /> : bpForms?.map( ( bpform ) => <BPForm key={ bpform.formId } bpform={ bpform } /> ) }</section>
			<section className='flex flex-wrap mb-6'>
				<div className='bg-[#293042] text-white w-full px-2.5'>
					<div className='m-1 float-left'>Data</div>
					<div className='m-1 float-right cursor-pointer'>+</div>
				</div>
			</section>
			<section className='flex flex-wrap mb-6 *:min-w-75 *:basis-1/5 *:p-3'>{ entitiesLoading ? <Loading className='basis-auto! min-w-0! mx-auto block m-2' /> : bpEntities?.map( ( { entityId, entityName, processEntityType, tableName, processId } ) =>
				<BPObject key={ entityId } body={ { 'Entity Name': entityName, 'Entity Type': processEntityType, 'Table Name': `${ processId?.replaceAll( '-', '' )  }_${ tableName }` } } icons={ [
					<Icon type='Notes' className='stroke-[#8DD1DC] cursor-pointer' size={ 42 } />,
					<Icon type='Delete' className='stroke-cyan! cursor-pointer' size={ 42 } />,
					<Icon type='Settings' className='stroke-cyan cursor-pointer' key='entity_action_3' size={ 42 } />
				] } />
			) }</section>
			<section className='flex flex-wrap mb-6'>
				<div className='bg-[#293042] text-white w-full px-2.5'>
					<div className='m-1 float-left'>Email Templates</div>
					<div className='m-1 float-right cursor-pointer'>+</div>
				</div>
			</section>
			<section className='flex flex-wrap mb-6 *:min-w-75 *:basis-1/5 *:p-3'>{ emailsLoading ? <Loading className='basis-auto! min-w-0! mx-auto block m-2' /> : bpEmails?.map( ( { templateId, templateName, subject } ) =>
				<BPObject key={ templateId } body={ {
					'Template Name': templateName,
					'Subject': subject
				} } icons={ [
					<Icon type='AltEdit' className='stroke-cyan cursor-pointer' size={ 42 } />,
					<Icon type='Open' className='stroke-cyan cursor-pointer' size={ 42 } />,
					<Icon type='Delete' className='stroke-cyan! cursor-pointer' size={ 42 } />
				] } />
			) }</section>
			<section className='flex flex-wrap mb-6'>
				<div className='bg-[#293042] text-white w-full px-2.5'>
					<div className='m-1 float-left'>User Groups</div>
					<div className='m-1 float-right cursor-pointer'>+</div>
				</div>
			</section>
			<section className='flex flex-wrap mb-6 *:min-w-75 *:basis-1/5 *:p-3'>{ groupsLoading ? <Loading className='basis-auto! min-w-0! mx-auto block m-2' /> : bpGroups?.map( ( { description, roleName, workflowId } ) =>
				<BPObject key={ `${ workflowId }_${ roleName }` } body={ {
					'Name': roleName,
					'Description': description
				} } icons={ [
					<Icon type='AltEdit' className='stroke-cyan cursor-pointer' size={ 42 } />,
					<Icon type='Users' className='stroke-cyan cursor-pointer' size={ 42 } />,
					<Icon type='Delete' className='stroke-cyan! cursor-pointer' size={ 42 } />
				] } />
			) }</section>
		</div>
	);

}