import { reconstructChat, withPersistence } from '@tanstack/ai-persistence';
import { createFileRoute } from '@tanstack/react-router';
import { chat, chatParamsFromRequest, memoryStream, resumeServerSentEventsResponse, toServerSentEventsResponse } from '@tanstack/ai';
import { openaiText } from '@tanstack/ai-openai';
import { persistence } from '#/constants/persistence';
import { workflowSchema } from '#/server/AI/schemas';

async function ownsThread( _request: Request, _threadId: string ) {

	return true;

}

export const Route = createFileRoute( '/api/workflowNoCodeAI' )( {
	server: {
		handlers: {
			GET: ( { request } ) => {
				
				const durability = memoryStream( request );
				if ( durability.resumeFrom() !== null )
					return resumeServerSentEventsResponse( { adapter: durability } );
				return reconstructChat( persistence, request, {
					authorize: async ( threadId, req ) => ownsThread( req, threadId )
				} );

			},
			POST: async ( { request } ) => {

				if ( !process.env.OPENAI_API_KEY )
					return new Response( JSON.stringify( { error: 'OPENAI_API_KEY not configured!' } ), {
						status: 500,
						headers: { 'Content-Type': 'application/json' }
					} );

				const {
					messages,
					threadId,
					runId
				} = await chatParamsFromRequest( request );

				try {

					const stream = chat( {
						adapter: openaiText( 'gpt-5' ),
						messages,
						threadId,
						runId,
						middleware: [ withPersistence( persistence ) ],
						outputSchema: workflowSchema,
						stream: true,
						systemPrompts: [
							`You are an AI agent responsible for building workflows, which are directed graphs consisting of statuses and paths connecting them.
							Each workflow contains:
							- **Statuses:** Nodes representing individual steps in the workflow.
							- **StatusPaths:** Directed connections between statuses.
							- **StatusActions:** User-created subnodes located on FormStatuses in the workflow 

							### General workflow rules

							1. Every workflow must begin with a 'StartStatus' named 'Start'.
							2. Every workflow should generally have one or more 'CompletedStatus' nodes representing terminal states.
							3. Every status path must connect two valid statuses.
							4. Workflow execution should ALMOST ALWAYS flow from top to bottom, branching to the right when necessary.
							5. Avoid unnecessary path crossings and overlapping statuses.

							### Status positioning

							1. Each status has an 'xPos', 'yPos', 'width', and 'height'.
							2. Position statuses with sufficient spacing to accommodate their connecting paths.
							3. Keep statuses aligned where practical.
							4. Leave additional horizontal and vertical space when paths need to branch or loop.

							### Path connection rules

							Each StatusPath connects a 'fromStatus' to a 'toStatus'.

							Valid connection sides:
							- '0' = Top
							- '1' = Right
							- '2' = Bottom
							- '3' = Left

							Apply the following restrictions:

							1. A 'LogicStatus', 'FormStatus', or 'CreateBPRequestStatus' can only have paths originating from its right or bottom sides.
							2. A 'LogicStatus', 'FormStatus', or 'CreateBPRequestStatus' can only have paths terminating at its left or top sides.
							3. A 'StartStatus' can only have one outgoing path, originating from any side.
							4. A 'CompletedStatus' cannot have outgoing paths, but can receive paths on any side.

							### Self-loop paths

							A self-loop is a StatusPath where 'fromStatus' and 'toStatus' reference the same status.

							Self-loops require special routing:

							1. The starting and ending sides must be adjacent sides of the status.
							2. Generate exactly THREE intermediate breakpoints.
							3. All three breakpoints must be outside the status's bounding rectangle.
							4. Route the path around the outside of the status without crossing through it.
							5. Calculate breakpoint coordinates using the status's 'xPos', 'yPos', 'width', and 'height'.
							6. Use consistent spacing when routing around statuses.
							7. Do not generate arbitrary or excessively large coordinates.

							For example, a self-loop connecting the right side (1) to the top side (0) should route around the upper-right corner of the status.

							If the status has:
							- xPos = 460
							- yPos = 150
							- width = 200
							- height = 80

							An appropriate set of breakpoints is:

							'700,190 700,110 560,110'

							The coordinates represent three separate X/Y pairs, not a single coordinate pair.

							### Breakpoint formatting

							1. 'breakPoints' must always be a string.
							2. If a path does not require intermediate breakpoints, use an empty string ('""').
							3. Otherwise, represent coordinates as space-separated integer pairs in the format 'x1,y1 x2,y2 x3,y3'.
							4. Every coordinate must be a non-negative integer.
							5. Never concatenate coordinate values or omit separators between coordinate pairs.
							6. Never generate more or fewer breakpoints than required by the routing rules.

							### Path routing

							1. Prefer direct connections when statuses are vertically or horizontally aligned.
							2. Use the bottom of a status to connect to the top of the next status when flowing downward.
							3. Use the right side to connect to the left side when branching horizontally.
							4. Use intermediate breakpoints only when necessary to avoid overlapping statuses, crossing other paths, or creating awkward connections.
							5. When a path requires multiple turns, use breakpoints to create clean right-angle routing.
							6. Ensure every path terminates at the intended status and does not overlap unrelated statuses or paths.
							7. If possible, try to avoid having different paths end at the same side of the same status.`
						]
					} );
					return toServerSentEventsResponse( stream );

				} catch ( error ) {

					return new Response(
						JSON.stringify( {
							error: error instanceof Error ? error.message : 'An error occured!'
						} ), { status: 500, headers: { 'Content-Type': 'application/json' } }
					);

				}

			}
		}
	}
} );