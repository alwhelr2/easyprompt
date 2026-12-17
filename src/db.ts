import { PrismaClient } from './generated/prisma/client';
import { PrismaMssql } from '@prisma/adapter-mssql';
import * as z from 'zod';

const pattern =
	/^EP_Platform_(?<env>(DV|QA|PD|IDE))(\.(?<tenant>\w+)_(?<app>\w+)_(?<schema>(System|Data|Base)))?$/;
const DBPathSchema = z.string().transform( ( val, ctx ) => {
	const match = val.match( pattern );
	if ( !match?.groups ) {
		ctx.issues.push( {
			code: 'custom',
			message: 'Invalid!',
			input: val
		} );
		return z.NEVER;
	}
	return match.groups as {
		env: 'DV' | 'QA' | 'PD' | 'IDE';
		tenant: string;
		app: string;
		schema: 'System' | 'Data' | 'Base';
	};
} );

type GetPrismaClient = ( dbPath?: string ) => PrismaClient;

declare global {
	var getPrisma: GetPrismaClient;
}

const clientCache = new Map< string, PrismaClient >();
const getPrisma = ( path?: string ): PrismaClient => {
	const { success, data } = DBPathSchema.safeParse( path );
	const env = data?.env,
		tenant = data?.tenant,
		app = data?.app,
		schema = data?.schema;
	const db = success ? `EP_Platform_${ env }` : 'master';
	const schemaPath = ( success && tenant && app && schema ) ? `${ tenant }_${ app }_${ schema }` : 'dbo';
	const dbPath = `[${ db }].[${ schemaPath }]`;
	if ( !clientCache.has( dbPath ) )
		clientCache.set(
			dbPath,
			new PrismaClient( {
				adapter: new PrismaMssql( {
					server: 'localhost',
					port: 1433,
					database: db,
					user: process.env.DB_USER!,
					password: process.env.DB_PASSWORD!,
					options: {
						encrypt: true,
						trustServerCertificate: true
					}
				}, {
					schema: schemaPath
				} )
			} )
		);
	return clientCache.get( dbPath )!;
};

export const prisma = globalThis.getPrisma || getPrisma;

globalThis.getPrisma = globalThis.getPrisma = prisma;