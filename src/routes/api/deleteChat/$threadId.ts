import { persistence } from '#/constants/persistence';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute( '/api/deleteChat/$threadId' )( {
	server: {
		handlers: {
			POST: async ( { params: { threadId } } ) => {

				await persistence.stores.messages.saveThread( threadId, [] );
				return new Response( `Chat deleted.` );

			}
		}
	}
} );