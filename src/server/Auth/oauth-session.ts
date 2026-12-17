import { sealData, unsealData } from 'iron-session';
import {
    getCookie,
    setCookie,
    deleteCookie
} from '@tanstack/react-start/server';
import type { EnvTenantApp } from '#/types/misc';


const COOKIE_NAME = 'google_oauth_transaction';
const COOKIE_TTL = 10 * 60;

export interface GoogleOAuthTransaction {
    state: string;
    codeVerifier: string;
    nonce: string;
    sessionType: EnvTenantApp;
    redirectUri: string;
    returnTo: string;
    createdAt: number;
}

function getCookieOptions() {
    return {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax' as const,
        path: '/',
        maxAge: COOKIE_TTL
    };
}

/**
 * Creates an encrypted OAuth transaction cookie.
 */
export async function saveGoogleOAuthTransaction(
    transaction: GoogleOAuthTransaction
) {
    const sealed = await sealData( transaction, {
        password: process.env.SESSION_SECRET!,
        ttl: COOKIE_TTL
    } );

    setCookie(
        COOKIE_NAME,
        sealed,
        getCookieOptions()
    );
}

/**
 * Retrieves and validates the OAuth transaction.
 */
export async function getGoogleOAuthTransaction(): Promise< GoogleOAuthTransaction | null > {
    const sealed = getCookie( COOKIE_NAME );

    if ( !sealed )
        return null;

    const transaction = await unsealData< GoogleOAuthTransaction >(
        sealed, {
            password: process.env.SESSION_SECRET!,
            ttl: COOKIE_TTL
        }
	);

    if (
        !transaction ||
        typeof transaction.state !== 'string' ||
        typeof transaction.codeVerifier !== 'string' ||
        typeof transaction.nonce !== 'string' ||
        typeof transaction.returnTo !== 'string' ||
        typeof transaction.redirectUri !== 'string' ||
        typeof transaction.createdAt !== 'number' ||
        !transaction.sessionType ||
        Date.now() - transaction.createdAt > COOKIE_TTL * 1000
    ) {
        return null;
    }

    return transaction;
}

/**
 * Removes the temporary OAuth transaction cookie.
 */
export function clearGoogleOAuthTransaction() {
    deleteCookie( COOKIE_NAME, {
        path: '/',
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax'
    } );
}