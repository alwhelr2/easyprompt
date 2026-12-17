import { createFileRoute, Outlet } from '@tanstack/react-router';

export const Route = createFileRoute( '/$env/$tenant_app/Page' )( {
	component: Page
} )

function Page() {

	return (
		<div className='w-[95%] mx-auto overflow-hidden flex justify-center'>
			<div className='flex overflow-hidden px-1.5 pb-1.5'>
				<Outlet />
			</div>
		</div>
	);

};