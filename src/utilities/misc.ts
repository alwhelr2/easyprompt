import type { envTenantAppSchema } from '#/schemas/misc';
import type { ENV, EnvTenantApp, InquireSearch, Result, SCM_Status } from '#/types/misc';
import type { useNavigate } from '@tanstack/react-router';
import type { RefObject } from 'react';
import * as z from 'zod';

export const formDataToObject = ( formData: FormData ) =>
	Object.fromEntries( 
		[ ...formData.entries() ]
			.filter( ( [ , value ] ) => value && typeof value === 'string' )
			.map( ( [ key, value ] ) => [ key, value as string ] )
	 );

export const mergeRefs =
	< T >( ...refs: ( RefObject< T | null > | undefined )[] ) =>
	( node: T ) => {
		for ( const ref of refs ) if ( ref ) ref.current = node;
	};

export function toStringRecord( 
	obj: Record< string, string | number | undefined >
 ): Record< string, string > {
	return Object.fromEntries( 
		Object.entries( obj )
			.filter( ( [ , value ] ) => value !== undefined )
			.map( ( [ key, value ] ) => [ key, String( value ) ] )
	 );
}

export async function transformPromise< T, R >( 
	promise: Promise< T >,
	transform: ( data: T ) => R | Promise< R >
 ): Promise< R > {
	const data = await promise;
	return transform( data );
}

export function getSCMLink( {
	checkoutBy,
	currentPath,
	env,
	userId
}: SCM_Status & { env: ENV; userId: string } ) {
	return env === 'DV' && currentPath === 'DV' && checkoutBy === userId ? 'Edit' : 'Read Only';
}

export function availableForCheckout( {
	checkoutBy,
	currentPath,
	projectId,
	projectName
}: SCM_Status ) {
	return !( checkoutBy && projectId && projectName && currentPath );
}

export function getSCMAction( { checkoutBy, currentPath, projectId, projectName }: SCM_Status ) {
	return !availableForCheckout( { checkoutBy, currentPath, projectId, projectName } )
		? `Checked Out By: ${ checkoutBy } in project ${ projectId } - ${ projectName } ( ${ currentPath } )`
		: `Add To Project`;
}

export const sleep = ( ms: number ) => new Promise< void >( ( resolve ) => setTimeout( resolve, ms ) );

export const updateFilter = < K extends keyof Record< string, any > >( {
	key,
	value,
	navigate
}: {
	key: K;
	value: any;
	navigate: ReturnType< typeof useNavigate >;
} ) =>
	navigate( {
		to: '.',
		search: ( prev ) => ( {
			...prev,
			filters: {
				...prev.filters,
				[ key ]: value
			}
		} )
	} );

export async function tryCatch< T, E = Error >( promise: Promise< T > ): Promise< Result< T, E > > {
	try {
		const data = await promise;
		return { data, error: null };
	} catch ( error ) {
		return { data: null, error: error as E };
	}
}

export const conditionalString = ( condition: boolean, str: string ): string | undefined =>
	condition ? str : undefined;

export const transformTableName = ( tableName: string, { tenant, app, env }: z.infer< typeof envTenantAppSchema > ) =>
	tableName
		.replaceAll( '(System).', `EP_Platform_${ env }.${ tenant }_${ app }_System.[` )
		.replaceAll( '(Base).', `EP_Platform_${ env }.${ tenant }_${ app }_Base.[` )
		.replaceAll( '(Data).', `EP_Platform_${ env }.${ tenant }_${ app }_Data.[` );
	
export const clearTableName = ( tableName: string ) =>
	tableName
		.replaceAll( '(System).', `` )
		.replaceAll( '(Base).', `` )
		.replaceAll( '(Data).', `` );

export const transformOperator = ( operator: string, ignoreCase?: boolean ) => {

	switch ( operator ) {

		case 'Equals':
			return '=';
		case 'Contains':
		case 'StartsWith':
		case 'EndsWith':
			return ignoreCase ? 'ILIKE' : 'LIKE';
		case 'NotEquals':
			return '!=';
		default:
			return operator;

	}

};

export const transformTablePath = ( tablePath: string, { env, tenant, app }: EnvTenantApp ) => {

	switch ( tablePath ) {

		case 'Base':
		case 'Data':
		case 'System':
			return `EP_Platform_${ env }.${ tenant }_${ app }_${ tablePath }`;
		default:
			return `EP_Platform_${ env }.${ tenant }_${ tablePath }`;

	}

};

export const formatDate = ( date: Date ) => {

    const pad = ( n: number, digits = 2 ) => String( n ).padStart( digits, '0' );
	return `${ date.getFullYear() }-${ pad( date.getMonth() + 1 ) }-${ pad( date.getDate() ) } ${ pad( date.getHours() ) }:${ pad( date.getMinutes() ) }:${ pad( date.getSeconds() ) }.${ pad( date.getMilliseconds(), 3 ) }`;

};

export const InquireSearchOptions = {
	select: ( { filters, pageSize, sortBy, sortOrder }: InquireSearch ) => ( { filters, pageSize, sortBy, sortOrder } )
};