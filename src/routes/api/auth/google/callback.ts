import { clearGoogleOAuthTransaction, getGoogleOAuthTransaction } from '#/server/Auth/oauth-session';
import { useAppSession } from '#/server/Auth/session';
import { createFileRoute } from '@tanstack/react-router';
import { prisma } from '#/db';
import { exchangeGoogleAuthorizationCode } from '#/utilities/auth';

export const Route = createFileRoute( '/api/auth/google/callback' )( {
	server: {
		handlers: {
			GET: async ( { request } ) => {

				try {

					const url = new URL( request.url );
					const code = url.searchParams.get( 'code' );
					const state = url.searchParams.get( 'state' );

					const transaction = await getGoogleOAuthTransaction();

					if (
						!code ||
						!state ||
						!transaction ||
						state !== transaction.state
					) throw new Error( 'Invalid OAuth transaction' );

					const { codeVerifier, sessionType, returnTo } = transaction;
					const { env, tenant } = sessionType;

					// Remove the temporary transaction cookie.
					clearGoogleOAuthTransaction();
					const tokens = await exchangeGoogleAuthorizationCode(
						code,
						codeVerifier
					);

					// Retrieve Google profile.
					const response = await fetch(
						'https://openidconnect.googleapis.com/v1/userinfo', {
							headers: {
								Authorization: `Bearer ${ tokens.access_token }`
							}
						}
					);

					if ( !response.ok ) throw new Error( 'Google profile retrieval failed' );

					const { email, email_verified }: {
						sub: string;
						name: string;
						given_name: string;
						family_name: string;
						picture: string;
						email: string;
						email_verified: boolean;
					} = await response.json();

					if ( !email_verified ) throw new Error( 'Email not verified!' );

					const user = await prisma( `EP_Platform_${ env }.${ tenant }_Security_Base` ).ePUsers.findUnique( {
						where: { userId: email },
						select: {
							currentLoginTime: true,
							email: true,
							firstName: true,
							lastName: true,
							userId: true,
							userAuthorizationType: true
						}
					} );

					if ( !user ) throw new Error( 'Invalid credentials!' );
					const session = await useAppSession( sessionType );
					session.User = user;
					await session.save();

					return Response.redirect(
						returnTo,
						302
					);

				} catch ( error ) {

					console.log( 'Failed to authenticate with Google!', error );
					throw new Response( 'Failed to authenticate with Google!', { status: 500 } );

				}
				

			}
		}
	}
} );