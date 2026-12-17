import NCMenu from '#/components/layout/NCMenu';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute( '/IDEv2/$env/$tenant_app/Page/Home' )( {
	component: NCMenu,
	head: () => ( { meta: [ { title: 'Home' } ] } )
} );