import { useLocation, type NotFoundRouteProps } from '@tanstack/react-router';

function NotFound( { data }: NotFoundRouteProps ) {

	const loc = useLocation();

	return (
		<div className='mx-auto'>
			<div className='flex border-b justify-center border-[rgba(189,208,216)] py-12.5'>
				<div className='shrink-0 content-center text-xl'>
					<p>
						The application encountered an exception while processing your request.
						<br />
						Please contact your support team.
					</p>
				</div>
				<div className='px-25'>
					<img src='/logo-icon.png' width={ 360 } />
				</div>
			</div>
			<div className='border-t border-[rgba(189,208,216)] py-12.5 text-lg'>
				{ typeof data === 'string'
					? data
					: `View with name ${ loc.pathname.substring( loc.pathname.lastIndexOf( '/' ) + 1 ) } not found.` }
			</div>
		</div>
	);

}

export default NotFound;