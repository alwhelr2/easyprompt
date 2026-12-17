import type { EnvTenantApp } from '#/types/misc';
import { create } from 'zustand/react';
import { persist } from 'zustand/middleware';
import type { SessionData } from '#/server/Auth/session';

type Link = {
	linkText: string;
	path: string;
	lastVisited: Date;
};

type EASYProcessStore = {
	aiChatOpen: boolean;
	colorScheme: 'dark' | 'light';
	recentLinks: Record< string, Link[] | undefined >;
	user?: SessionData[ 'User' ] | null;
	toggleAIChat: () => void;
	closeAIChat: () => void;
	setColorScheme: ( colorScheme: 'dark' | 'light' ) => void;
	addLink: ( linkText: string, path: string, envTenantApp: EnvTenantApp ) => void;
	deleteLink: ( path: string, envTenantApp: EnvTenantApp ) => void;
	clearLinks: () => void;
	setUser: ( user: SessionData[ 'User' ] | null ) => void;
};

export const useEASYProcessStore = create< EASYProcessStore >()(
	persist(
		( set ) => ( {
			aiChatOpen: false,
			colorScheme: 'light',
			recentLinks: {},
			toggleAIChat: () =>
				set( ( { aiChatOpen } ) => ( {
					aiChatOpen: !aiChatOpen
				} ) ),
			closeAIChat: () =>
				set( () => ( {
					aiChatOpen: false
				} ) ),
			setColorScheme: ( colorScheme ) =>
				set( () => ( {
					colorScheme
				} ) ),
			addLink: ( linkText, path, { env, tenant, app } ) =>
				set( ( { recentLinks } ) => ( {
					recentLinks: {
						...recentLinks,
						[ `${ env }_${ tenant }_${ app }` ]: [
							...( recentLinks[ `${ env }_${ tenant }_${ app }` ]?.filter(
								( { linkText: oldLinkText } ) => oldLinkText !== linkText
							) ?? [] ),
							{ path, linkText, lastVisited: new Date() }
						]
					}
				} ) ),
			deleteLink: ( path, { env, tenant, app } ) =>
				set( ( { recentLinks } ) => ( {
					recentLinks: {
						...recentLinks,
						[ `${ env }_${ tenant }_${ app }` ]: recentLinks[ `${ env }_${ tenant }_${ app }` ]?.filter(
							( { path: oldPath } ) => oldPath !== path
						)
					}
				} ) ),
			clearLinks: () => set( () => ( {
				recentLinks: {}
			} ) ),
			setUser: ( user ) => set( () => ( { user } ) )
		} ), { name: 'EASYProcess' }
	)
);