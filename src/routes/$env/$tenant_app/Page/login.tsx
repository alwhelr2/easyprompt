import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute( '/$env/$tenant_app/Page/login' )( {
	component: RouteComponent
} )

function RouteComponent() {

	return (
		<div>Hello "/$env/$tenant_app/Page/login"!</div>
	);

}