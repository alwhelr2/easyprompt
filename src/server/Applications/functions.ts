import { createServerFn } from '@tanstack/react-start';
import { prisma } from '#/db';
import { envTenantAppMiddleware } from '#/middleware';
import { Prisma, type Application } from '#/generated/prisma/client';

export const getApplication = createServerFn()
	.middleware( [ envTenantAppMiddleware ] )
	.handler( async ( { context: { tenant, app, IDEEnv, System_IDE_BaseSchema } } ) => prisma( IDEEnv ).$queryRaw<
		Partial< {
			app: string;
			tenant: string;
		} >[]
	>`
		SELECT
			Name as app,
			TenantName as tenant
		FROM
			[${ Prisma.raw( IDEEnv ) }].[${ Prisma.raw( System_IDE_BaseSchema ) }].Tenants as t
			INNER JOIN
			[${ Prisma.raw( IDEEnv ) }].[${ Prisma.raw( System_IDE_BaseSchema ) }].Applications AS a
			ON a.TenantId = t.TenantId
		WHERE
			LOWER(t.TenantName) = ${ tenant.toLowerCase() } AND
			LOWER(a.Name) = ${ app.toLowerCase() }
	` );

export const getApplications = createServerFn()
	.middleware( [ envTenantAppMiddleware ] )
	.handler( async ( { context: { tenant, IDEEnv, System_IDE_BaseSchema } } ) => prisma( IDEEnv ).$queryRaw<
		Partial< Application >[]
	>`
		SELECT
			a.Name as name,
			a.Description as description,
			a.Architecture as architecture,
			a.ApplicationImage as applicationImage,
			a.Id as id
		FROM
			[${ Prisma.raw( IDEEnv ) }].[${ Prisma.raw( System_IDE_BaseSchema ) }].Tenants as t
			INNER JOIN
			[${ Prisma.raw( IDEEnv ) }].[${ Prisma.raw( System_IDE_BaseSchema ) }].Applications as a
			ON a.TenantId = t.TenantId
		WHERE
			t.TenantName = ${ tenant }
	` );