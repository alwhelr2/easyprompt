import { envTenantAppMiddleware } from '#/middleware';
import { createServerFn } from '@tanstack/react-start';
import { prisma } from '#/db';
import { Prisma, type Menus, type MenuItems } from '#/generated/prisma/client';
import type { SCM_Status } from '#/types/misc';
import { MenuItemsSearchSchema, MenusSearchSchema } from '#/misc/routeSearches';

export const getMenus = createServerFn()
	.middleware( [ envTenantAppMiddleware ] )
	.validator( MenusSearchSchema )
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
				App_BaseSchema,
				IDEEnv,
				App_SystemSchema
			}
		} ) => {

			const skip = pageSize ? ( page - 1 ) * pageSize : 0;
			const [ menus, [ { count } ] ] = await prisma( AppEnv ).$transaction( [
				prisma( AppEnv ).$queryRaw<( SCM_Status & Partial< Menus > )[]>`
					SELECT
						menus.MenuId AS menuId,
						menus.Name AS name,
						menus.Description AS description,
						menus.NavigationUrl AS navigationUrl,
						menus.MenuLinkToWindow AS menuLinkToWindow,
						menus.WinAttribute AS winAttribute,
						scm.CheckoutBy AS checkoutBy,
						scm.CurrentPath AS currentPath,
						scm.ProjectId AS projectId,
						scm.Name AS projectName

					FROM
						[${ Prisma.raw( AppEnv ) }].[${ Prisma.raw( App_BaseSchema ) }].Menus AS menus LEFT JOIN
						[${ Prisma.raw( IDEEnv ) }].[${ Prisma.raw( App_SystemSchema ) }].SCM_Status AS scm
						ON menus.MenuId = scm.ObjectId

					WHERE
						( ${ filters.filter } = '' OR
						menus.Name LIKE CONCAT('%', ${ filters.filter }, '%') OR
						menus.Description LIKE CONCAT('%', ${ filters.filter }, '%') )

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
					[${ Prisma.raw( AppEnv ) }].[${ Prisma.raw( App_BaseSchema ) }].Menus AS menus

				WHERE
					( ${ filters.filter } = '' OR
					menus.Name LIKE CONCAT('%', ${ filters.filter }, '%') OR
					menus.Description LIKE CONCAT('%', ${ filters.filter }, '%') )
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
				items: menus
			};
		}
	);

export const getMenuItems = createServerFn()
	.middleware( [ envTenantAppMiddleware ] )
	.validator( MenuItemsSearchSchema )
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
				App_BaseSchema,
				IDEEnv,
				App_SystemSchema
			}
		} ) => {

			const skip = pageSize ? ( page - 1 ) * pageSize : 0;
			const [ menuItems, [ { count } ] ] = await prisma( AppEnv ).$transaction( [
				prisma( AppEnv ).$queryRaw<( SCM_Status & Partial< MenuItems > )[]>`
					SELECT
						menuItems.MenuItemId AS menuItemId,
						menuItems.Name AS name,
						menuItems.Description AS description,
						menuItems.NavigationUrl AS navigationUrl,
						menuItems.WinAttribute AS winAttribute,
						menuItems.Target AS target,
						scm.CheckoutBy AS checkoutBy,
						scm.CurrentPath AS currentPath,
						scm.ProjectId AS projectId,
						scm.Name AS projectName

					FROM
						[${ Prisma.raw( AppEnv ) }].[${ Prisma.raw( App_BaseSchema ) }].MenuItems AS menuItems
						LEFT JOIN
						[${ Prisma.raw( IDEEnv ) }].[${ Prisma.raw( App_SystemSchema ) }].SCM_Status AS scm
						ON menuItems.MenuItemId = scm.ObjectId

					WHERE
						( ${ filters.filter } = '' OR
						menuItems.Name LIKE CONCAT('%', ${ filters.filter }, '%') OR
						menuItems.Description LIKE CONCAT('%', ${ filters.filter }, '%') )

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
					[${ Prisma.raw( AppEnv ) }].[${ Prisma.raw( App_BaseSchema ) }].MenuItems AS menuItems

				WHERE
					( ${ filters.filter } = '' OR
					menuItems.Name LIKE CONCAT('%', ${ filters.filter }, '%') OR
					menuItems.Description LIKE CONCAT('%', ${ filters.filter }, '%') )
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
				items: menuItems
			};
		}

	);
