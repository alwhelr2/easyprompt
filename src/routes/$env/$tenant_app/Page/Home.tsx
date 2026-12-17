import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute( '/$env/$tenant_app/Page/Home' )( {
	component: Home
} )

function Home() {

	return <div>Hello "/$env/$tenant_app/Page/Home"!</div>;

}