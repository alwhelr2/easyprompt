import { envTenantAppMiddleware } from '#/middleware';
import { createServerFn } from '@tanstack/react-start';
import { Prisma, type Methods } from '#/generated/prisma/client';
import { prisma } from '#/db';
import type { SCM_Status } from '#/types/misc';
import { MethodsSearchSchema } from '#/misc/routeSearches';

export const getLowCodeMethods = createServerFn()
	.middleware( [ envTenantAppMiddleware ] )
	.validator( MethodsSearchSchema )
	.handler(
		async ( {
			data: {
				page,
				pageSize,
				filters,
				sortBy: [ sortBy ],
				sortOrder: [ sortOrder ]
			},
			context: {
				AppEnv,
				IDEEnv,
				App_SystemSchema,
			}
		} ) => {

			const skip = pageSize ? ( page - 1 ) * pageSize : 0;
			const [ lcMethods, [ { count } ] ] = await prisma( AppEnv ).$transaction( [
				prisma( AppEnv ).$queryRaw<( SCM_Status & Partial< Methods > )[]>`
					SELECT
						methods.MethodDescription AS methodDescription,
						methods.MethodId AS methodId,
						methods.MethodName AS methodName,
						methods.Usage AS usage,
						methods.DesignMode AS designMode,
						scm.CheckoutBy AS checkoutBy,
						scm.CurrentPath AS currentPath,
						scm.ProjectId AS projectId,
						scm.Name AS projectName

					FROM
						[${ Prisma.raw( AppEnv ) }].[${ Prisma.raw( App_SystemSchema ) }].Methods AS methods LEFT JOIN
						[${ Prisma.raw( IDEEnv ) }].[${ Prisma.raw( App_SystemSchema ) }].SCM_Status AS scm
						ON methods.MethodId = scm.ObjectId

					WHERE
						( ${ filters.designMode } = '' OR methods.DesignMode = ${ filters.designMode } ) AND
						( ${ filters.filter } = '' OR methods.MethodDescription LIKE CONCAT('%', ${ filters.filter }, '%') OR methods.MethodId LIKE CONCAT('%', ${ filters.filter }, '%') OR methods.MethodName LIKE CONCAT('%', ${ filters.filter }, '%') )
						
					ORDER BY
						${ Prisma.raw( sortBy ) } ${ Prisma.raw( sortOrder ) }

					OFFSET ${ skip } ROWS
							
					FETCH NEXT ${ pageSize } ROWS ONLY
				`,
				prisma( AppEnv ).$queryRaw<
					{ count: bigint; }[]
				>`
				SELECT
					COUNT(*) AS count

				FROM
					[${ Prisma.raw( AppEnv ) }].[${ Prisma.raw( App_SystemSchema ) }].Methods AS methods

				WHERE
					( ${ filters.designMode } = '' OR methods.DesignMode = ${ filters.designMode } ) AND
					( ${ filters.filter } = '' OR methods.MethodDescription LIKE CONCAT('%', ${ filters.filter }, '%') OR methods.MethodId LIKE CONCAT('%', ${ filters.filter }, '%') OR methods.MethodName LIKE CONCAT('%', ${ filters.filter }, '%') )
			`
			] );
			const totalRecords = Number( count );
			const totalPages = pageSize ? Math.ceil( totalRecords / pageSize ) : 1;
			return {
				paging: {
					currentPage: page,
					totalPages,
					hasMore: page < totalPages,
					totalRecords
				},
				items: lcMethods
			};
		}

	);
