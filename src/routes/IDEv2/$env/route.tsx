import { EnvironmentsSchema } from '#/schemas/misc';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute( '/IDEv2/$env' )( {
	preload: false,
	params: {
		parse: ( params ) => EnvironmentsSchema.parse( params )
	},
	loader: async ( { context } ) => context.queryClient.invalidateQueries()
} );