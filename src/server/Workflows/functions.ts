import { envTenantAppMiddleware } from '#/middleware';
import { createServerFn } from '@tanstack/react-start';
import { prisma } from '#/db';

export const getWorkflow = createServerFn()
	.middleware( [ envTenantAppMiddleware ] )
	.validator( ( workflowId: string ) => workflowId )
	.handler( async ( { data: workflowId, context: { App_BasePath } } ) => prisma( App_BasePath ).workflows.findUnique( {
		where: { workflowId }
	} ) );

export const getWorkflowStatuses = createServerFn()
	.middleware( [ envTenantAppMiddleware ] )
	.validator( ( workflowId: string ) => workflowId )
	.handler( async ( { data: workflowId, context: { App_SystemPath } } ) => prisma( App_SystemPath ).workflowStatuses.findMany( {
		where: { workflowId }
	} ) );

export const getWorkflowStatusActions = createServerFn()
	.middleware( [ envTenantAppMiddleware ] )
	.validator( ( workflowId: string ) => workflowId )
	.handler( async ( { data: workflowId, context: { App_SystemPath } } ) => prisma( App_SystemPath ).workflowStatusActions.findMany( {
		where: { workflowId }
	} ) );

export const getWorkflowStatusExits = createServerFn()
	.middleware( [ envTenantAppMiddleware ] )
	.validator( ( workflowId: string ) => workflowId )
	.handler( async ( { data: workflowId, context: { App_SystemPath } } ) => prisma( App_SystemPath ).workflowStatusExits.findMany( {
		where: { workflowId }
	} ) );