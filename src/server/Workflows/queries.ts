import { queryOptions } from '@tanstack/react-query';
import { getWorkflow, getWorkflowStatusActions, getWorkflowStatuses, getWorkflowStatusExits } from './functions';

export const workflowQueryOptions = ( data: string ) => queryOptions( {
	queryKey: [ 'workflow', data ],
	queryFn: () => getWorkflow( { data } )
} );

export const workflowStatusQueryOptions = ( data: string ) => queryOptions( {
	queryKey: [ 'workflow_status', data ],
	queryFn: () => getWorkflowStatuses( { data } )
} );

export const workflowStatusActionQueryOptions = ( data: string ) => queryOptions( {
	queryKey: [ 'workflow_status_actions', data ],
	queryFn: () => getWorkflowStatusActions( { data } )
} );

export const workflowStatusExitQueryOptions = ( data: string ) => queryOptions( {
	queryKey: [ 'workflow_status_exits', data ],
	queryFn: () => getWorkflowStatusExits( { data } )
} );