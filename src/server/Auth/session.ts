import type { EnvTenantApp } from '#/types/misc';
import { getCookie, setCookie } from '@tanstack/react-start/server';
import { getIronSession } from 'iron-session';

export type SessionData = {
	User?: {
		userId: string;
		firstName: string | null;
		lastName: string | null;
		userAuthorizationType: string | null;
		email: string | null;
		currentLoginTime: string | null;
	};
};

export function useAppSession( { env, tenant, app }: EnvTenantApp ) {
	return getIronSession< SessionData >( {
		read: getCookie,
		write: setCookie
	}, {
		cookieName: `EP_Platform_${ env }.${ tenant }_${ app }`,
		password: process.env.SESSION_SECRET!,
		cookieOptions: {
			httpOnly: true,
			sameSite: 'lax' as const,
			secure: true,
			path: '/',
			maxAge: 60 * Number( process.env.COOKIE_AGE_MIN ?? '1' )
		}
	} );
}