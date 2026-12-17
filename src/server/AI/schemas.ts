import { createIdSchema } from '#/schemas/misc';
import * as z from 'zod';

const coordinatesSchema = z.string().regex(
	/^(?:\d+,\d+(?:\s+\d+,\d+)*)?$/,
	'Expected coordinates in format: x1,y1 x2,y2 x3,y3...'
).default( '' ).optional();

export const workflowStatusPathSideSchema = z.union( [
	z.literal( 0 ).meta( { description: 'Represents the top side of the status' } ),
	z.literal( 1 ).meta( { description: 'Represents the right side of the status' } ),
	z.literal( 2 ).meta( { description: 'Represents the bottom side of the status' } ),
	z.literal( 3 ).meta( { description: 'Represents the left side of the status' } )
] ).meta( { description: 'Represents the side of the status either the beginning or the end of the workflow status path attaches to' } );

export const workflowStatusPathSchema = z.object( {
	fromStatus: createIdSchema( 'FCO' ).meta( { description: 'The unique ID of the status the path starts at' } ),
	toStatus: createIdSchema( 'FCO' ).optional().meta( { description: 'The unique ID of the status the path ends at' } ),
	breakPoints: coordinatesSchema.meta( { description: 'A list of x,y coordinates of each breakpoint in the path- if there are no breakpoints in the path, this is an empty string' } ),
	fromSide: workflowStatusPathSideSchema.meta( { description: 'The side of the status the beginning of the path attaches to' } ),
	toSide: workflowStatusPathSideSchema.optional().meta( { description: 'The side of the status the end of the path attaches to' } ),
	id: z.number().min( 10000 ).meta( { description: 'The unique ID of the status path' } ),
	name: z.string().meta( { description: 'The name of the status path' } )
} ).meta( { description: `The flow path of a workflow, defined by a 'from' status to a 'to' status` } );

export const workflowStatusTypeSchema = z.union( [
	z.literal( 'StartStatus' ).meta( { description: 'The beginning status of a workflow that each request will start at' } ),
	z.literal( 'FormStatus' ).meta( { description: 'A status that provides a specific form for the workflow/business process request for the user to fill out' } ),
	z.literal( 'LogicStatus' ).meta( { description: 'A status that runs automatically without any user input, meant to run logic to update data pertinent to the request or other related tables' } ),
	z.literal( 'CreateBPRequestStatus' ).meta( { description: `The status that turns the request from a temporary record in the BP_Requests table to an permanent, created request via toggling the 'Temp' column from False to True` } ),
	z.literal( 'CompletedStatus' ).meta( { description: 'The final status of a workflow that each request will end at' } )
] ).meta( { description: 'The type of the status in the workflow' } );

export const workflowStatusSchema = z.object( {
	statusId: createIdSchema( 'FCO' ).meta( { description: 'The unique ID of the status' } ),
	statusName: z.string().meta( { description: 'The name of the status for the workflow' } ),
	statusType: workflowStatusTypeSchema,
	xPos: z.number().nonnegative().meta( { description: 'The x-position of the workflow status on the canvas, relative to the upper-left corner of the status' } ),
	yPos: z.number().nonnegative().meta( { description: 'The y-position of the workflow status on the canvas, relative to the upper-left corner of the status' } ),
	// width: z.number().meta( { description: 'The width of the status - if the statusType is either CompletedStatus or StartStatus it will be 160, if not it will be 200' } ),
	// height: z.number().meta( { description: 'The height of the status - if the statusType is either CompletedStatus or StartStatus it will be 70, if not it will be 80' } )
} ).meta( { description: 'A status node of the workflow which requests from that workflow can pass through or sit at' } );

export const workflowStatusAction = z.object( {
	statusId: createIdSchema( 'FCO' ).meta( { description: 'The unique ID of the FormStatus the action is on' } ),
	action: z.string().meta( { description: 'The name of the action' } )
} ).meta( { description: 'An action that can be taken when a request is on a FormStatus' } );

export const workflowSchema = z.object( {
	statuses: z.array( workflowStatusSchema ).meta( { description: 'The statuses for the workflow that each request can pass through or sit at.  The statusId of every status should be unique' } ),
	statusPaths: z.array( workflowStatusPathSchema ).meta( { description: 'The status paths that define the direction of a request through the workflow.  The id of each status path should be unique' } ),
	statusActions: z.array( workflowStatusAction ).meta( { description: 'The actions available for all the FormStatuses on the workflow' } )
} ).meta( { description: 'A workflow represented by a directed graph' } );

export type Workflow = z.infer< typeof workflowSchema >;
export type WorkflowStatus = z.infer< typeof workflowStatusSchema >;
export type WorkflowStatusType = z.infer< typeof workflowStatusTypeSchema >;
export type WorkflowStatusPath = z.infer< typeof workflowStatusPathSchema >;
export type WorkflowStatusPathSide = z.infer< typeof workflowStatusPathSideSchema >;