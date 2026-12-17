import { Link, useParams } from '@tanstack/react-router';
import {
	BookOpen,
	CircleQuestionMark,
	ListChecks,
	LogOut,
	Menu,
	MessageCircleMore,
	SquareArrowOutUpRight
} from 'lucide-react';
import { useEASYProcessStore } from '#/stores/easyprocess';
import { useShallow } from 'zustand/react/shallow';
import { environments } from '#/constants/misc';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { logoutMutationOptions } from '#/server/Auth/mutations';
import type { ENV, EnvTenantApp } from '#/types/misc';
import { currentSessionQueryOptions } from '#/server/Auth/queries';
import type { EPUsers } from '#/generated/prisma/browser';
import clsx from 'clsx';

const envClassName: Record< string, string > = {
	'DV': 'bg-[lightgreen]',
	'QA': 'bg-yellow',
	'PD': 'bg-red'
};

function EnvironmentDropdown() {

	return (
		<div
			id='env-dropdown'
			popover='auto'
			className='anchored-[--env] min-w-30 text-base text-eerie-black bg-white rounded-sm border border-[rgba(0,0,0,.15)]'
		>
			<div className='py-2'>
				{ environments.map( ( env ) => (
					<Link
						key={ env }
						to='.'
						params={ { env } }
						className='block hover:text-white hover:bg-blue px-2 py-1'
					>
						{ env }
					</Link>
				) ) }
			</div>
		</div>
	);

};

function UserDropdown( { user, logout, ...envTenantApp }: EnvTenantApp< {
	user: Partial< EPUsers >;
	logout: ( { data: { env, tenant, app } }: { data: EnvTenantApp } ) => void
} > ) {

	return (
		<div
			id='user-dropdown'
			popover='auto'
			className='anchored-[--user] min-w-30 text-base text-eerie-black bg-white rounded-sm border border-[rgba(0,0,0,.15)]'
		>
			<div className='py-2'>
				<div className='select-none hover:bg-[#E9ECEF] whitespace-nowrap py-1 px-4'>
					<strong className='mr-1'>Authorization:</strong>
					<span>{ user?.userAuthorizationType }</span>
				</div>
				<div className='my-2 border-t-[rgba(0,0,0,.15)] border-t' />
				<div className='select-none hover:bg-[#E9ECEF] whitespace-nowrap py-1 px-4'>
					<strong className='mr-1'>Last Login Time:</strong>
					<span>2026-04-30 07:54:07.070</span>
				</div>
				<div className='my-2 border-t-[rgba(0,0,0,.15)] border-t' />
				<div className='select-none hover:bg-[#E9ECEF] whitespace-nowrap py-1 px-4'>
					<span onClick={ () => logout( { data: envTenantApp } ) } className='cursor-pointer flex items-center'>
						<LogOut className='stroke-black! inline-block mr-1' size={ 16 } />
						<span>Log Out</span>
					</span>
				</div>
			</div>
		</div>
	);

};

function Navbar() {

	const queryClient = useQueryClient();
	const { mutate: logout } = useMutation( {
		...logoutMutationOptions,
		onSuccess: () => queryClient.invalidateQueries( { queryKey: [ 'session' ] } )
	} );

	const { env, tenant_app } = useParams( { strict: false } );
	const tenant = tenant_app?.split( '_' )[ 0 ], app = tenant_app?.split( '_' )[ 1 ];

	const { data: user } = useQuery( {
		...currentSessionQueryOptions( {
			env: ( env as ENV )!, tenant: tenant!, app: app!
		} ),
		enabled: !!env && !!tenant && !!app
	} );
	const { toggleAIChat } = useEASYProcessStore(
		useShallow( ( { toggleAIChat } ) => ( { toggleAIChat } ) )
	);

	return (
		<header className='shadow-[0_.5rem_1rem_rgba(0,0,0,0.15)] group-has-[.canvas]:hidden'>
			<nav className='flex bg-cyan dark:bg-onyx text-[#F8F9FA] shadow-lg relative items-center justify-between py-2'>
				<div className='ms-4 flex items-center'>
					<button className='cursor-pointer inline-block' popoverTarget='app-menu'>
						<Menu size={ 36 } />
					</button>
					<Link
						to={ !env || !tenant_app ? '/' : '/IDEv2/$env/$tenant_app/Page/Home' }
						className='md:inline-block hidden'
					>
						<img alt='K-Rise Systems' className='w-30' src='/KRiseBanner.webp' fetchPriority='high' />
					</Link>
				</div>
				{ ( user && tenant && app && env ) && (
					<div className='relative inline-flex align-middle [&_svg]:stroke-white'>
						<div title='No-Code User Guide' className='pr-2.5 flex items-center'>
							<a
								href='https://epdocs.krisesystems.com/Page/No-Code-User-Guide'
								target='_blank'
								className='md:inline-block hidden'
							>
								<CircleQuestionMark className='-mt-0.5' size={ 25 } />
							</a>
						</div>
						<Link
							target='_blank'
							title='Open App'
							className='pr-2.5 flex items-center'
							to='/$env/$tenant_app/Page/Home'
							params={ { env, tenant_app: `${ tenant }_${ app }` } }
							>
							<SquareArrowOutUpRight size={ 30 } />
						</Link>
						<a
							title='Library'
							href='ObjectLibrary'
							className='max-sm:hidden flex justify-center items-center pr-2.5'
						>
							<BookOpen size={ 30 } />
						</a>
						<Link
							title='Projects'
							to='/IDEv2/$env/$tenant_app/Page/Projects'
							params={ { env: env as ENV, tenant_app: `${ tenant }_${ app }` } }
							className='max-sm:hidden flex justify-center items-center pr-2.5'
						>
							<ListChecks size={ 25 } />
						</Link>
						<span className='content-center pr-2.5 cursor-pointer'>
							<MessageCircleMore onClick={ toggleAIChat } size={ 25 } />
						</span>
						<button popoverTarget='env-dropdown' className={ clsx( 'cursor-pointer anchor-[--env] p-4 select-none flex-auto text-eerie-black py-1.5 px-3 font-bold flex rounded-[10px] shadow-[0px_0px_5px_white] mr-2', envClassName[ env ] ) }>
							<span>{ env }</span>
							<span className='ml-1 transition-[transform] duration-200 ease-in-out [:root:has(#env-dropdown:popover-open)_&]:rotate-x-0 rotate-x-180'>⮙</span>
						</button>
						<div className='-ml-px relative inline-flex'>
							<button
								popoverTarget='user-dropdown'
								id='user'
								className='anchor-[--user] items-center relative flex-auto py-1.5 px-3 text-[1rem] p-4 select-none flex cursor-pointer'
							>
								<span>{ user.firstName }</span>
								<span className='ml-1 transition-[transform] duration-200 ease-in-out [:root:has(#user-dropdown:popover-open)_&]:rotate-x-0 rotate-x-180'>⮙</span>
							</button>
						</div>
						<UserDropdown
							env={ env as ENV }
							tenant={ tenant }
							app={ app }
							user={ user }
							logout={ logout }
						/>
						<EnvironmentDropdown />
					</div>
				) }
			</nav>
		</header>
	);

}

export default Navbar;