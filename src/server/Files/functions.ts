import type { EnvTenantApp } from '#/types/misc';
import { createServerFn } from '@tanstack/react-start';

export const getDirectoryListing = createServerFn( { method: 'GET' } )
	.validator( ( data: EnvTenantApp< { dir?: string; type: 'Web' | 'App'; sortBy: string; sortOrder: 'ASC' | 'DESC'; } > ) => data )
	.handler( async ( { data: { dir, type, env, app, tenant, sortBy, sortOrder } } ) => {
		const path = await import( 'path' );
		const { stat, readdir } = await import( 'fs/promises' );
		const ROOT_DIR = path.resolve(
			process.cwd(),
			`${ process.env.BASE_PATH ?? `public/files` }/${ tenant }_${ app }/${ env }/${ type === 'App' ? 'appfiles' : 'webfiles' }`
		);

		const requested = dir ?? '';

		const safeRelative = path.normalize( requested );
		if ( path.isAbsolute( safeRelative ) ) throw new Error( 'Invalid path!' );

		const fullPath = path.resolve( ROOT_DIR, safeRelative );
		const pathRel = path.relative( ROOT_DIR, fullPath );

		if (
			pathRel.startsWith( '..' ) ||
			path.isAbsolute( pathRel )
		)
			throw new Error( 'Access denied!' );

		const dirStat = await stat( fullPath );

		if ( !dirStat.isDirectory() ) throw new Error( 'Not a folder!' );

		const entries = await readdir( fullPath, {
			withFileTypes: true
		} );

		const results = await Promise.all( entries.map( async ( entry ) => {
			const entryPath = path.join( fullPath, entry.name );
			const fileStat = await stat( entryPath );

			return {
				name: entry.name,
				type: entry.isDirectory() ? 'folder' : 'file',
				path: path.posix.join( requested.replaceAll( '\\', '/' ), entry.name ),
				size: entry.isFile() ? `${ ( fileStat.size / 1000 ).toFixed( 1 ) } KB` : null,
				modifiedAt: fileStat.birthtime
			};
		} ) );
		return results.sort( ( entryA, entryB ) => {
			if ( entryA.type === 'folder' ) {
				if ( entryB.type === 'folder' ) return 0;
				return -1;
			} else if ( entryB.type === 'folder' ) {
				if ( entryA.type === 'folder' ) return 1;
				return 0;
			} else {
				if ( sortBy === 'fileName' ) {
					if ( sortOrder === 'ASC' ) return entryA.name.localeCompare( entryB.name );
					return entryB.name.localeCompare( entryA.name );
				} else if ( sortBy === 'size' ) {
					if ( sortOrder === 'ASC' ) return Number( entryA.size?.slice( 0, -3 ) ) - Number( entryB.size?.slice( 0, -3 ) );
					return Number( entryB.size?.slice( 0, -3 ) ) - Number( entryA.size?.slice( 0, -3 ) );
				} else {
					if ( sortOrder === 'ASC' ) return entryA.modifiedAt.getTime() - entryB.modifiedAt.getTime();
					return entryB.modifiedAt.getTime() - entryA.modifiedAt.getTime();
				}
			}
		} );
	} );
