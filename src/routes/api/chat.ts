import { reconstructChat, withPersistence } from '@tanstack/ai-persistence';
import { createFileRoute } from '@tanstack/react-router';
import { chat, chatParamsFromRequest, memoryStream, resumeServerSentEventsResponse, toServerSentEventsResponse } from '@tanstack/ai';
import { openaiText } from '@tanstack/ai-openai';
import { persistence } from '#/constants/persistence';
// import { imageGenerator } from '#/server/AI/agents';

async function ownsThread( _request: Request, _threadId: string ) {

	return true;

}

export const Route = createFileRoute( '/api/chat' )( {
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
						// subagents: {
						// 	agents: [ imageGenerator ],
						// 	limits: { maxDepth: 1, maxCalls: 8, timeoutMs: 120_000 }
						// }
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