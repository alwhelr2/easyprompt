import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute( '/' )( {
	component: Home
} );

function Home() {

	return (
		<div className='flex flex-col items-center gap-4'>
			<h2>Home</h2>
		</div>
	);

}