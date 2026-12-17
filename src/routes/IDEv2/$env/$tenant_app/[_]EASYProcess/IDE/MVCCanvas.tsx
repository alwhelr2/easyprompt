import { createFileRoute } from '@tanstack/react-router';
import * as z from 'zod';

export const Route = createFileRoute( '/IDEv2/$env/$tenant_app/_EASYProcess/IDE/MVCCanvas' )( {
	component: MVCCanvas,
	validateSearch: z.object( {
		Id: z.string()
	} )
} );

function MVCCanvas() {

	const { Id } = Route.useSearch();

	return <>MVCCanvas: { Id }</>;

}