import { createHash, randomBytes, pbkdf2Sync, timingSafeEqual } from 'node:crypto';

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID!;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET!;
const GOOGLE_REDIRECT_URI = process.env.GOOGLE_REDIRECT_URI!;

const GOOGLE_AUTHORIZATION_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token';

export function verifyPassword( password: string, storedHash: string ): boolean {

	const [ algorithm, iterationsString, _saltLength, saltString, expectedHashString ] =
		storedHash.split( ':' );

	if ( algorithm !== 'sha1' ) return false;

	const iterations = Number( iterationsString );
	const salt = Buffer.from( saltString, 'base64' );
	const expectedHash = Buffer.from( expectedHashString, 'base64' );

	const actualHash = pbkdf2Sync( password, salt, iterations, expectedHash.length, 'sha1' );

	return (
		actualHash.length === expectedHash.length && timingSafeEqual( actualHash, expectedHash )
	);

}

interface GoogleAuthorizationOptions {
    state: string;
    nonce: string;
    codeVerifier: string;
}

interface GoogleTokenResponse {
    access_token: string;
    expires_in: number;
    refresh_token?: string;
    scope: string;
    token_type: string;
    id_token: string;
}

export async function exchangeGoogleAuthorizationCode(
    code: string,
    codeVerifier: string
): Promise< GoogleTokenResponse > {
    const response = await fetch( GOOGLE_TOKEN_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: new URLSearchParams( {
            grant_type: 'authorization_code',
            code,
            client_id: GOOGLE_CLIENT_ID,
            client_secret: GOOGLE_CLIENT_SECRET,
            redirect_uri: GOOGLE_REDIRECT_URI,
            code_verifier: codeVerifier
        } )
    } );

    if ( !response.ok )
        throw new Error( `Google token exchange failed: ${ await response.text() }` );

    return response.json() as Promise< GoogleTokenResponse >;
}

export function generateRandomString( length = 32 ): string {
    return randomBytes( length ).toString( 'base64url' );
}

function generateCodeChallenge( verifier: string ): string {
    return createHash( 'sha256' )
        .update( verifier )
        .digest( 'base64url' );
}

export function createGoogleAuthorizationURL( options: GoogleAuthorizationOptions ): URL {
    const url = new URL( GOOGLE_AUTHORIZATION_URL );

    url.searchParams.set( 'client_id', GOOGLE_CLIENT_ID );
    url.searchParams.set( 'redirect_uri', GOOGLE_REDIRECT_URI );
    url.searchParams.set( 'response_type', 'code' );
    url.searchParams.set( 'scope', 'openid email profile' );

    url.searchParams.set( 'state', options.state );
    url.searchParams.set( 'nonce', options.nonce );

    url.searchParams.set( 'code_challenge', generateCodeChallenge( options.codeVerifier ) );
    url.searchParams.set( 'code_challenge_method', 'S256' );

    return url;
}