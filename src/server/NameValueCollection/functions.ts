import { envTenantAppMiddleware } from '#/middleware';
import { createServerFn } from '@tanstack/react-start';
import { prisma } from '#/db';
import { Prisma, type NameValueCollection } from '#/generated/prisma/client';
import type { SCM_Status } from '#/types/misc';
import { NameValueCollectionsSearchSchema, NameValuesSearchSchema } from '#/misc/routeSearches';

export const getNameValues = createServerFn()
	.middleware( [ envTenantAppMiddleware ] )
	.validator( NameValueCollectionsSearchSchema )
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
				App_BaseSchema
			}
		} ) => {

			const skip = pageSize ? ( page - 1 ) * pageSize : 0;
			const [ nvs, [ { count } ] ] = await prisma( AppEnv ).$transaction( [
				prisma( AppEnv ).$queryRaw<
					( SCM_Status & {
						name: string;
						description: string;
					} )[]
				>`
				SELECT
					nv.Name AS name,
					nv.Description AS description,
					scm.CheckoutBy AS checkoutBy,
					scm.CurrentPath AS currentPath,
					scm.ProjectId AS projectId,
					scm.Name AS projectName

				FROM
					[${ Prisma.raw( AppEnv ) }].[${ Prisma.raw( App_BaseSchema ) }].NameValues AS nv LEFT JOIN
					[${ Prisma.raw( IDEEnv ) }].[${ Prisma.raw( App_SystemSchema ) }].SCM_Status AS scm
					ON nv.Name = scm.ObjectId

				WHERE
					( ${ filters.filter } = '' OR nv.Name LIKE CONCAT('%', ${ filters.filter }, '%') OR nv.Description LIKE CONCAT('%', ${ filters.filter }, '%') )
					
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
					[${ Prisma.raw( AppEnv ) }].[${ Prisma.raw( App_BaseSchema ) }].NameValues AS nv

				WHERE
					( ${ filters.filter } = '' OR nv.Name LIKE CONCAT('%', ${ filters.filter }, '%') OR nv.Description LIKE CONCAT('%', ${ filters.filter }, '%') )
			`
			] );
			const totalRecords = Number( count );
			const totalPages = pageSize ? Math.ceil( totalRecords / pageSize ) : 1;
			return {
				items: nvs,
				paging: {
					currentPage: page,
					totalPages,
					hasMore: page < totalPages,
					totalRecords
				}
			};
		}

	);

export const getNameValueCollection = createServerFn()
	.middleware( [ envTenantAppMiddleware ] )
	.validator( NameValuesSearchSchema )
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
				App_BaseSchema
			}
		} ) => {

			const skip = pageSize ? ( page - 1 ) * pageSize : 0;
			const [ nvcs, [ { count } ] ] = await prisma( AppEnv ).$transaction( [
				prisma( AppEnv ).$queryRaw< Partial< NameValueCollection >[] >`
					SELECT
						nvc.idx AS idx,
						nvc.Name AS name,
						nvc.NameValue AS nameValue,
						nvc.NameValueDescription AS nameValueDescription,
						nvc.NameValueDescription2 AS nameValueDescription2,
						nvc.Comments AS comments

					FROM
						[${ Prisma.raw( AppEnv ) }].[${ Prisma.raw( App_BaseSchema ) }].NameValueCollection AS nvc

					WHERE
						${ filters.name } = nvc.Name AND
						(
							${ filters.filter } = '' OR
							nvc.NameValue LIKE CONCAT('%', ${ filters.filter }, '%') OR
							nvc.NameValueDescription LIKE CONCAT('%', ${ filters.filter }, '%') OR
							nvc.NameValueDescription2 LIKE CONCAT('%', ${ filters.filter }, '%')
						)
						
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
					[${ Prisma.raw( AppEnv ) }].[${ Prisma.raw( App_BaseSchema ) }].NameValueCollection AS nvc

				WHERE
					${ filters.name } = nvc.Name AND
					(
						${ filters.filter } = '' OR
						nvc.NameValue LIKE CONCAT('%', ${ filters.filter }, '%') OR
						nvc.NameValueDescription LIKE CONCAT('%', ${ filters.filter }, '%') OR
						nvc.NameValueDescription2 LIKE CONCAT('%', ${ filters.filter }, '%')
					)
			`
			] );
			const totalRecords = Number( count );
			const totalPages = pageSize ? Math.ceil( totalRecords / pageSize ) : 1;
			return {
				items: nvcs,
				paging: {
					currentPage: page,
					totalPages,
					hasMore: page < totalPages,
					totalRecords
				}
			};
		}

	);

export const getNameValue = createServerFn()
	.middleware( [ envTenantAppMiddleware ] )
	.validator( ( data: string ) => data )
	.handler( async ( { data: name,
		context: {
			App_BasePath
		} } ) =>
		prisma( App_BasePath ).nameValues.findUnique( {
			where: { name }
		} )
	);

export const moveNameValue = createServerFn()
	.middleware( [ envTenantAppMiddleware ] )
	.validator( ( data: Pick< NameValueCollection, 'name' | 'nameValue' > & { dragIndex: number; dropIndex: number; } ) => data )
	.handler( async ( { data: { name, nameValue, dragIndex, dropIndex }, context: { App_BaseSchema, AppEnv } } ) => prisma( AppEnv ).$transaction( async ( tx ) => {
		if ( dragIndex < dropIndex )
			await tx.$executeRaw`
				UPDATE [${ Prisma.raw( AppEnv ) }].[${ Prisma.raw( App_BaseSchema ) }].NameValueCollection
				SET idx = idx - 1
				WHERE idx > ${ dragIndex } AND idx <= ${ dropIndex } AND Name = ${ name }
			`;
		else if ( dragIndex > dropIndex )
			await tx.$executeRaw`
				UPDATE [${ Prisma.raw( AppEnv ) }].[${ Prisma.raw( App_BaseSchema ) }].NameValueCollection
				SET idx = idx + 1
				WHERE idx >= ${ dropIndex } AND idx < ${ dragIndex } AND Name = ${ name }
			`;
		await tx.$executeRaw`
			UPDATE [${ Prisma.raw( AppEnv ) }].[${ Prisma.raw( App_BaseSchema ) }].NameValueCollection
			SET idx = ${ dropIndex }
			WHERE Name = ${ name } AND NameValue = ${ nameValue }
		`;
	} ) );