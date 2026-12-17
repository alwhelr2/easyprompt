import NewRequests from '#/components/bp_workbench/NewRequests';
import NoCodeGrid from '#/components/NoCodeGrid';
import { bpQueryOptions } from '#/server/BusinessProcesses/queries';
import { useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import * as z from 'zod';

export const Route = createFileRoute( '/$env/$tenant_app/Page/BPWorkbench' )( {
	component: RouteComponent,
	validateSearch: z.object( {
		processId: z.string()
	} )
} );

function RouteComponent() {

	const { processId } = Route.useSearch();
	const { data: [ bp ] } = useSuspenseQuery( bpQueryOptions( { filters: { processId } } ) );

	return (
		<div className='flex flex-col gap-48 overflow-hidden px-1.5 pb-1.5'>
			<NewRequests processName='MonthlyFinancialChange' />
			{ bp?.wbdsId && <NoCodeGrid processId={ processId } gridId={ bp.wbdsId } /> }
		</div>
	);

};