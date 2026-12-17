import { envTenantAppMiddleware } from '#/middleware';
import { createServerFn } from '@tanstack/react-start';
import { Prisma } from '#/generated/prisma/client';
import { prisma } from '#/db';
import type { SCM_Status } from '#/types/misc';
import { WebpagesWidgetsAndTemplatesSearchSchema } from '#/misc/routeSearches';

export const getLowCodeViews = createServerFn()
	.middleware( [ envTenantAppMiddleware ] )
	.validator( WebpagesWidgetsAndTemplatesSearchSchema )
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
				IDEEnv,
				AppEnv,
				App_SystemSchema,
				App_SystemPath
			}
		} ) => {

			const skip = pageSize ? ( page - 1 ) * pageSize : 0;
			const [ lcViews, [ { count } ] ] = await prisma( App_SystemPath ).$transaction( [
				prisma( App_SystemPath ).$queryRaw<
					( SCM_Status & {
						viewName: string;
						uiType: string;
						description: string;
						usage: string;
						viewId: string;
						noCode?: string;
					} )[]
				>`
				SELECT
					mvcViews.ViewName AS viewName,
					mvcViews.UIType As uiType,
					mvcViews.Description AS description,
					mvcViews.Usage AS usage,
					mvcViews.ViewId AS viewId,
					mvcViews.NoCode AS noCode,
					scm.CheckoutBy AS checkoutBy,
					scm.CurrentPath AS currentPath,
					scm.ProjectId AS projectId,
					scm.Name AS projectName

				FROM
					[${ Prisma.raw( AppEnv ) }].[${ Prisma.raw( App_SystemSchema ) }].MVC_Views AS mvcViews
					LEFT JOIN
					[${ Prisma.raw( IDEEnv ) }].[${ Prisma.raw( App_SystemSchema ) }].SCM_Status AS scm
					ON mvcViews.ViewId = scm.ObjectId

				WHERE
					mvcViews.UIType NOT IN ( 'BP_Form', 'BPForm' ) AND
					( mvcViews.NoCode != 'True' OR mvcViews.NoCode IS NULL ) AND
					( ${ filters.uiType } = '' OR mvcViews.UIType IN (${ filters.uiType }) ) AND
					( ${ filters.template } != 'With' OR mvcViews.Template != '' ) AND
					( ${ filters.template } != 'Without' OR mvcViews.Template = '' ) AND
					( ${ filters.designMode } != 'No-Code' OR mvcViews.NoCode = 'True' ) AND
					( ${ filters.designMode } != 'Low-Code' OR COALESCE( mvcViews.NoCode, '' ) != 'True' ) AND
					( ${ filters.filter } = '' OR mvcViews.ViewName LIKE CONCAT('%', ${ filters.filter }, '%') OR mvcViews.ViewId LIKE CONCAT('%', ${ filters.filter }, '%') )
				
				ORDER BY
					${ Prisma.raw( sortBy ) } ${ Prisma.raw( sortOrder ) }

				OFFSET ${ skip } ROWS

				FETCH NEXT ${ pageSize } ROWS ONLY
			`,
				prisma( App_SystemPath ).$queryRaw<
					{ count: bigint; }[]
				>`
				SELECT
					COUNT(*) AS count

				FROM
					[${ Prisma.raw( AppEnv ) }].[${ Prisma.raw( App_SystemSchema ) }].MVC_Views AS mvcViews
					LEFT JOIN
					[${ Prisma.raw( IDEEnv ) }].[${ Prisma.raw( App_SystemSchema ) }].SCM_Status AS scm
					ON mvcViews.ViewId = scm.ObjectId

				WHERE
					mvcViews.UIType NOT IN ( 'BP_Form', 'BPForm' ) AND
					( mvcViews.NoCode != 'True' OR mvcViews.NoCode IS NULL ) AND
					( ${ filters.uiType } = '' OR mvcViews.UIType IN (${ filters.uiType }) ) AND
					( ${ filters.template } != 'With' OR mvcViews.Template != '' ) AND
					( ${ filters.template } != 'Without' OR mvcViews.Template = '' ) AND
					( ${ filters.designMode } != 'No-Code' OR mvcViews.NoCode = 'True' ) AND
					( ${ filters.designMode } != 'Low-Code' OR COALESCE( mvcViews.NoCode, '' ) != 'True' ) AND
					( ${ filters.filter } = '' OR mvcViews.ViewName LIKE CONCAT('%', ${ filters.filter }, '%') OR mvcViews.ViewId LIKE CONCAT('%', ${ filters.filter }, '%') )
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
				items: lcViews
			};
		}
	);
