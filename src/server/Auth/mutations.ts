import { mutationOptions } from '@tanstack/react-query';
import { googleLoginFn, loginFn, logoutFn } from './functions';

export const loginMutationOptions = mutationOptions( {
	mutationFn: loginFn
} );

export const logoutMutationOptions = mutationOptions( {
	mutationFn: logoutFn
} );

export const googleLoginMutationOptions = mutationOptions( {
	mutationFn: googleLoginFn
} );