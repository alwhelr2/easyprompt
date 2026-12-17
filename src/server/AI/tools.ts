import { toolDefinition } from '@tanstack/ai';
import * as z from 'zod';

export const generateImageToolDef = toolDefinition( {
	name: 'generate_image',
	description: 'Create a new image, or revise an earlier one by passing baseImageId. For revisions, prompt describes the change.',
	inputSchema: z.object( {
		prompt: z.string(),
		baseImageId: z.string().optional().describe( 'ID of a previous image to revise' )
	} )
} );

// export const generateWorkflowToolDef = toolDefinition( {
// 	name: 'generate_workflow',
// 	description: 'Creates a workflow',
// 	inputSchema: z.object(),
// 	outputSchema: z.object( {
// 		statuses: z.array( z.object( {
// 			statusName: z.string().meta( { description: 'The name of the status for the workflow' } ),
// 			statusType: z.enum( workflowStatusTypes ).meta( { description: 'The type of status' } )
// 		} ) ).meta( { description: 'The statuses for the workflow that each request will pass through' } ),

// 	} )
// } );