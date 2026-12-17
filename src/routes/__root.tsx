/// <reference types="vite/client" />

import {
	HeadContent,
	Scripts,
	createRootRouteWithContext,
	useHydrated
} from '@tanstack/react-router';
import { type QueryClient } from '@tanstack/react-query';
import { Activity, lazy, Suspense, type ReactNode } from 'react';
import appCss from '../styles.css?url';
import clsx from 'clsx';
import Footer from '#/components/layout/Footer';
import Navbar from '#/components/layout/Navbar';
import { ModalProvider } from '#/contexts/ModalContext';
import Loading from '#/components/Loading';
import { useEASYProcessStore } from '#/stores/easyprocess';
import { useShallow } from 'zustand/react/shallow';
import { useDelayedNavigationLoading } from '#/hooks/useDelayedNavigationLoading';
const AIChat = lazy( () => import( '#/components/layout/AIChat' ) );

export const Route = createRootRouteWithContext< {
	queryClient: QueryClient;
} >()( {
	head: () => ( {
		meta: [ {
			charSet: 'utf-8'
		}, {
			name: 'viewport',
			content: 'width=device-width, initial-scale=1'
		}, {
			title: 'EASYProcess NC'
		} ],
		links: [ {
			rel: 'stylesheet',
			href: appCss
		}, {
			rel: 'stylesheet',
			href: 'https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@48,400,0,0'
		} ],
		// scripts: [ {
		// 	crossOrigin: 'anonymous',
		// 	src: '//unpkg.com/react-scan/dist/auto.global.js'
		// } ]
	} ),
	shellComponent: RootDocument,
	onError: ( error ) => console.log( 'error', error )
} );

function RootDocument( { children }: { children: ReactNode } ) {

	const isHydrating = !useHydrated();
	const { colorScheme, aiChatOpen, user } = useEASYProcessStore(
		useShallow( ( { colorScheme, aiChatOpen, user } ) => ( { colorScheme, aiChatOpen, user } ) )
	);
	const isNavigating = useDelayedNavigationLoading();

	return (
		<html lang='en' className={ clsx( colorScheme === 'dark' && 'dark' ) }>
			<head>
				<HeadContent />
			</head>
			<body className='font-sans-serif group has-[.dialog]:overflow-hidden text-eerie-black dark:text-light-gray dark:bg-[radial-gradient(circle_at_top,var(--outer-space)_0%,var(--onyx)_100%)] dark:scheme-dark'>
				<ModalProvider>
					{ ( isHydrating || isNavigating ) && (
						<>
							{/* <div className='hidden group-has-[.dialog]:block fixed top-0 left-0 z-10 w-screen h-screen bg-black opacity-50' /> */}
							<div className='dialog absolute! z-20 left-[50vw] top-[50vh] -translate-1/2 bg-white rounded-lg border border-[rgba(0,0,0,0.2)]'>
								<Loading className='m-8' />
							</div>
						</>
					) }
					<div className='hidden group-has-[#app-menu:popover-open]:block group-has-[.dialog]:block fixed top-0 left-0 z-10 w-screen h-screen bg-black opacity-50' />
					<div className='flex flex-col min-h-screen max-h-screen group-has-[>.dialog]:blur-xs group-has-[#app-menu:popover-open]:blur-xs'>
						<Navbar />
						<main className='has-[.canvas]:overflow-hidden group-has-[#app-menu:popover-open]:overflow-hidden overflow-y-auto grow not-has-[.canvas]:p-6 flex flex-col items-center *:self-center *:not-[menu]:not-has-[.checkers]:w-[stretch]'>
							{ children }
						</main>
						<Footer />
					</div>
					<Activity mode={ aiChatOpen && user ? 'visible' : 'hidden' }>
						<Suspense>
							<AIChat user={ user! } />
						</Suspense>
					</Activity>
				</ModalProvider>
				<Scripts />
			</body>
		</html>
	);

}