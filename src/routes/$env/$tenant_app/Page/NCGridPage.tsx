import NoCodeGrid from '#/components/NoCodeGrid';
import { createFileRoute } from '@tanstack/react-router';
import * as z from 'zod';

export const Route = createFileRoute( '/$env/$tenant_app/Page/NCGridPage' )( {
	component: RouteComponent,
	validateSearch: z.object( {
		gridId: z.string(),
		processId: z.string().optional()
	} )
} )

function RouteComponent() {

	const filters = Route.useSearch( {
		select: ( { gridId, processId } ) => ( { gridId, processId } )
	} );

	return (
		<NoCodeGrid
			{ ...filters }
		/>
	);

};