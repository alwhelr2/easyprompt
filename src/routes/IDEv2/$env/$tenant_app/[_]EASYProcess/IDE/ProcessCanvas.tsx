import { createFileRoute } from '@tanstack/react-router';
import * as z from 'zod';

export const Route = createFileRoute( '/IDEv2/$env/$tenant_app/_EASYProcess/IDE/ProcessCanvas' )( {
	component: ProcessCanvas,
	validateSearch: z.object( {
		Id: z.string()
	} )
} );

function ProcessCanvas() {

	const { Id } = Route.useSearch();

	return <>Process Canvas: { Id }</>;

}