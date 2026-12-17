import { envTenantAppMiddleware } from '#/middleware';
import { createServerFn } from '@tanstack/react-start';
import { prisma } from '#/db';
import { Prisma } from '#/generated/prisma/client';
import { RESTAPIsSearchSchema } from '#/misc/routeSearches';

export const getRESTResources = createServerFn()
	.middleware( [ envTenantAppMiddleware ] )
	.validator( RESTAPIsSearchSchema )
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
				App_BasePath,
				App_BaseSchema,
				App_SystemSchema,
				AppEnv
			}
		} ) => {

			const skip = pageSize ? ( page - 1 ) * pageSize : 0;
			const [ restAPIs, count ] = await prisma( App_BasePath ).$transaction( [
				prisma( App_BasePath ).$queryRaw< {
					active: string;
					description: string;
					parentResource: string;
					resourceName: string;
					getServiceCount: number;
					deleteServiceCount: number;
					postServiceCount: number;
					putServiceCount: number;
					hasGet: boolean;
					hasPost: boolean;
					hasDelete: boolean;
					hasPut: boolean;
				}[] >`
					SELECT
						*
						
					FROM (
						SELECT
							rest.Active AS active,
							CAST(rest.Description AS VARCHAR) AS description,
							rest.ParentResource AS parentResource,
							rest.ResourceName AS resourceName,
							pco.getServiceCount AS getServiceCount,
							pco.deleteServiceCount AS deleteServiceCount,
							pco.postServiceCount AS postServiceCount,
							pco.putServiceCount AS putServiceCount,
							(CASE WHEN pco.getServiceCount > 0 THEN 'True' ELSE 'False' END)    AS hasGet,
							(CASE WHEN pco.postServiceCount > 0 THEN 'True' ELSE 'False' END)   AS hasPost,
							(CASE WHEN pco.deleteServiceCount > 0 THEN 'True' ELSE 'False' END) AS hasDelete,
							(CASE WHEN pco.putServiceCount > 0 THEN 'True' ELSE 'False' END)    AS hasPut

						FROM
							[${ Prisma.raw( AppEnv ) }].[${ Prisma.raw( App_BaseSchema ) }].REST_Resources rest 

						LEFT JOIN (
							SELECT
								ParentId1,
									COUNT(CASE WHEN ParentId2 = 'GET' THEN 1 END)    AS getServiceCount,
									COUNT(CASE WHEN ParentId2 = 'DELETE' THEN 1 END) AS deleteServiceCount,
									COUNT(CASE WHEN ParentId2 = 'POST' THEN 1 END)   AS postServiceCount,
									COUNT(CASE WHEN ParentId2 = 'PUT' THEN 1 END)    AS putServiceCount
								FROM [${ Prisma.raw( AppEnv ) }].[${ Prisma.raw( App_SystemSchema ) }].ProcessCanvasObjects
								WHERE ParentId2 IN ('GET', 'DELETE', 'POST', 'PUT')
									AND ServiceName NOT IN ('Start', 'Terminate')
								GROUP BY ParentId1
					) pco
					ON pco.ParentId1 = rest.ResourceName ) AS tbl
						
					WHERE
						(
							tbl.description LIKE CONCAT('%', ${ filters.filter }, '%')
							OR tbl.parentResource LIKE CONCAT('%', ${ filters.filter }, '%')
							OR tbl.resourceName LIKE CONCAT('%', ${ filters.filter }, '%')
						)
					
					ORDER BY
						${ Prisma.raw( sortBy ) } ${ Prisma.raw( sortOrder ) }

					OFFSET ${ skip } ROWS

					FETCH NEXT ${ pageSize } ROWS ONLY
				`,
				prisma( App_BasePath ).rEST_Resources.count( {
					where: {
						OR: [
							{ description: { contains: filters.filter } },
							{ parentResource: { contains: filters.filter } },
							{ resourceName: { contains: filters.filter } }
						]
					}
				} )
			] );
			const totalPages = pageSize ? Math.ceil( count / pageSize ) : 1;
			return {
				items: restAPIs,
				paging: {
					currentPage: page,
					totalPages,
					hasMore: page < totalPages,
					totalRecords: count
				}
			};
		}
	);
