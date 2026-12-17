import { envTenantAppMiddleware } from '#/middleware';
import { inquireSearchSchema } from '#/schemas/misc';
import { createServerFn } from '@tanstack/react-start';
import { prisma } from '#/db';
import { Prisma, type NoCodeGrids } from '#/generated/prisma/client';
import type { SCM_Status } from '#/types/misc';
import { clearTableName, transformOperator, transformTableName } from '#/utilities/misc';
import { convertExpressionFn } from '#/utilities/expression-builder/expression-builder.functions';
import { DatasourcesSearchSchema } from '#/misc/routeSearches';

export const runDatasource = createServerFn()
	.middleware( [ envTenantAppMiddleware ] )
	.validator( DatasourcesSearchSchema )
	.handler(
		async ( {
			data: { filters },
			context: {
				App_SystemPath,
				env, tenant, app
			}
		} ) => {
		
			const { gridId } = filters;
			const [ ncGrid, ncGridFilters, ncGridColumns, ncGridTableJoins, ncGridTableJoinColumns ] = await prisma( App_SystemPath ).$transaction( [
				prisma( App_SystemPath ).noCodeGrids.findUnique( {
					where: { gridId }
				} ),
				prisma( App_SystemPath ).noCodeGridFilters.findMany( {
					where: { gridId, active: { equals: 'true', mode: 'insensitive' } },
					orderBy: { idx: 'asc' }
				} ),
				prisma( App_SystemPath ).noCodeGridColumns.findMany( {
					where: { gridId, active: { equals: 'true', mode: 'insensitive' }, pageVisibility: { equals: 'show', mode: 'insensitive' } },
					orderBy: { idx: 'asc' }
				} ),
				prisma( App_SystemPath ).noCodeGridTableJoins.findMany( {
					where: { gridId, active: { equals: 'true', mode: 'insensitive' } },
					orderBy: { priority: 'asc' }
				} ),
				prisma( App_SystemPath ).noCodeGridTableJoinColumns.findMany( {
					where: { gridId, active: { equals: 'true', mode: 'insensitive' } },
					orderBy: { idx: 'asc' }
				} )
			] );
			const gridMainTable = clearTableName( ncGrid?.tableName ?? '' );
			let query = `\nSELECT${ ncGrid?.isDistinct?.toLowerCase() === 'true' ? ' DISTINCT' : '' }\n`;
			for ( let i = 0; i < ncGridColumns.length; i++ ) {

				const { tableName, columnName, columnId, expression } = ncGridColumns[ i ];
				query += tableName === '#expression' ? `${ ( await convertExpressionFn( { data: { expression, format: 'mssql' } } ) ).output } AS "${ columnId }"${ i < ncGridColumns.length - 1 ? ',' : '' }\n` : tableName === '#text' ? `'${ columnName }' AS "${ columnId }"${ i < ncGridColumns.length - 1 ? ',' : '' }\n` : `"${ tableName === gridMainTable ? 'tbl1' : tableName }"."${ columnName }" AS "${ columnId }"${ i < ncGridColumns.length - 1 ? ',' : '' }\n`;

			}
			query += `FROM\n${ transformTableName( ncGrid?.tableName ?? '', { app, tenant, env } ) }" "tbl1"\n`;
			for ( const { tableName, type, tableJoinId, alias } of ncGridTableJoins ) {

				query += `${ type } JOIN\n${ transformTableName( tableName ?? '', { app, tenant, env } ) }" "${ alias }"\nON\n`;
				const tblJoinCols = ncGridTableJoinColumns.filter( ( { tableJoinId: tJId, active } ) => tJId === tableJoinId && active?.toLowerCase() === 'true' );
				for ( let i = 0; i < tblJoinCols.length; i++ ) {

					const { fromColumn, toColumn, fromTable, toTable, operator, andOr } = tblJoinCols[ i ];
					const foundFromTable = ncGridTableJoins.find( ( { tableJoinId } ) => tableJoinId === fromTable )?.alias;
					const foundToTable = ncGridTableJoins.find( ( { tableJoinId } ) => tableJoinId === toTable )?.alias;
					query += `${ i > 0 ? `${ andOr }\n` : '' }(${ foundFromTable ? `"${ foundFromTable }".` : `"tbl1".` }"${ fromColumn }" ${ operator } ${ foundToTable ? `"${ foundToTable }".` : '"tbl1".' }"${ toColumn }")\n`;

				}

			}
			const hiddenFilters = ncGridFilters.filter( ( { filterType } ) => filterType?.toLowerCase() === 'hidden' );
			if ( hiddenFilters.length ) query += `WHERE\n`;
			for ( let i = 0; i < hiddenFilters.length; i++ ) {

				const { tableName, columnName, valueType, value, operator, ignoreCase, ignoreBlanks, dataType, andOr } = hiddenFilters[ i ];
				// console.log( `operator`, operator );
				const op = transformOperator( operator ?? '', ignoreCase?.toLowerCase() === 'true' );
				const filterValue = valueType === 'Static' ? value : ( valueType === 'QueryString' ? filters[ value ? value.charAt( 0 ).toLowerCase() + value.slice( 1 ) : '' ] : '' );
				if ( ignoreBlanks === 'true' && ( !filterValue || filterValue === '' ) ) continue;
				query += `"${ tableName === gridMainTable ? 'tbl1' : tableName }"."${ columnName }" ${ op } ${ ( operator === 'Contains' || operator === 'EndsWith' ) ? `'%' || ` : '' }${ dataType?.toLowerCase() === 'string' ? `'` : '' }${ filterValue }${ dataType?.toLowerCase() === 'string' ? `'` : '' }${ ( operator === 'Contains' || operator === 'StartsWith' ) ? `|| '%'` : '' }\n${ i < hiddenFilters.length - 1 ? andOr?.toUpperCase() : '' }\n`;

			}
			query += ( ncGrid?.defaultSortColumn && ncGrid?.defaultSortOrder ) ? `ORDER BY "${ ncGridColumns.find( ( { columnId } ) => ncGrid.defaultSortColumn === columnId )!.tableName === gridMainTable ? 'tbl1' : ncGridColumns.find( ( { columnId } ) => ncGrid.defaultSortColumn === columnId )!.tableName }"."${ ncGridColumns.find( ( { columnId } ) => ncGrid.defaultSortColumn === columnId )!.columnName }" ${ ncGrid.defaultSortOrder }` : '';
			console.log( `query`, query );
			const items: any[] = [];//await prisma( App_SystemPath ).$queryRawUnsafe< any[] >( query );
			// console.log( `items`, items );
			return {
				items,
				paging: {
					currentPage: 1,
					totalPages: 1,
					hasMore: false,
					totalRecords: items.length
				}
			};

		}
	);


export const getDatasources = createServerFn()
	.middleware( [ envTenantAppMiddleware ] )
	.validator( DatasourcesSearchSchema )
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
				App_SystemSchema
			}
		} ) => {

			const skip = pageSize ? ( page - 1 ) * pageSize : 0;
			const [ grids, [ { count } ] ] = await prisma( AppEnv ).$transaction( [
				prisma( AppEnv ).$queryRaw<
					( SCM_Status & Partial< NoCodeGrids > )[]
				>`
				SELECT
					grid.GridId AS gridId,
					grid.GridName AS gridName,
					grid.GridDescription AS gridDescription,
					grid.ConnectionInstance AS connectionInstance,
					grid.TableName AS tableName,
					grid.DefaultSortColumn AS defaultSortColumn,
					grid.DefaultSortOrder AS defaultSortOrder,
					grid.PageName AS pageName,
					grid.PageTitle AS pageTitle,
					grid.AddToMenu AS addToMenu,
					scm.CheckoutBy AS checkoutBy,
					scm.CurrentPath AS currentPath,
					scm.ProjectId AS projectId,
					scm.Name AS projectName

				FROM
					[${ Prisma.raw( AppEnv ) }].[${ Prisma.raw( App_SystemSchema ) }].NoCode_Grids AS grid LEFT JOIN
					[${ Prisma.raw( IDEEnv ) }].[${ Prisma.raw( App_SystemSchema ) }].SCM_Status AS scm
					ON grid.GridId = scm.ObjectId

				WHERE
					( ${ filters.filter } = '' OR grid.GridName LIKE CONCAT('%', ${ filters.filter }, '%') OR grid.GridDescription LIKE CONCAT('%', ${ filters.filter }, '%') ) AND
					( grid.ParentType = '' OR grid.ParentType IS NULL )
					
				ORDER BY
					${ Prisma.raw( sortBy ) } ${ Prisma.raw( sortOrder ) }

				OFFSET ${ skip } ROWS
						
				FETCH NEXT ${ pageSize } ROWS ONLY
			`,
				prisma( AppEnv ).$queryRaw< {
					count: bigint;
				}[] >`
				SELECT
					COUNT(*) AS count

				FROM
					[${ Prisma.raw( AppEnv ) }].[${ Prisma.raw( App_SystemSchema ) }].NoCode_Grids AS grid

				WHERE
					( ${ filters.filter } = '' OR grid.GridName LIKE CONCAT('%', ${ filters.filter }, '%') OR grid.GridDescription LIKE CONCAT('%', ${ filters.filter }, '%') ) AND
					( grid.ParentType = '' OR grid.ParentType IS NULL )
			`
			] );
			const totalRecords = Number( count );
			const totalPages = pageSize ? Math.ceil( totalRecords / pageSize ) : 1;
			return {
				items: grids,
				paging: {
					currentPage: page,
					totalPages,
					hasMore: page < totalPages,
					totalRecords
				}
			};

		}
	);

export const getDatasourceColumns = createServerFn()
	.middleware( [ envTenantAppMiddleware ] )
	.validator( inquireSearchSchema( {} ) )
	.handler( async ( { data: {
		filters: {
			gridId
		} },
		context: {
			App_SystemPath
		} } ) => prisma( App_SystemPath ).noCodeGridColumns.findMany( {
		where: { gridId },
		orderBy: { idx: 'asc' }
	} ) );

export const getDatasourceTableJoinCols = createServerFn()
	.middleware( [ envTenantAppMiddleware ] )
	.validator( inquireSearchSchema( {} ) )
	.handler( async ( { data: {
		filters: {
			gridId
		} },
		context: {
			App_SystemPath
		} } ) => prisma( App_SystemPath ).noCodeGridTableJoinColumns.findMany( {
		where: { gridId },
		orderBy: { idx: 'asc' }
	} ) );

export const getDatasourceTableJoins = createServerFn()
	.middleware( [ envTenantAppMiddleware ] )
	.validator( inquireSearchSchema( {} ) )
	.handler( async ( { data: {
		filters: {
			gridId
		} }, context: {
			App_SystemPath
		} } ) => prisma( App_SystemPath ).noCodeGridTableJoins.findMany( {
		where: { gridId }
	} ) );

export const getDatasourceFilters = createServerFn()
	.middleware( [ envTenantAppMiddleware ] )
	.validator( inquireSearchSchema( {} ) )
	.handler( async ( { data: {
		filters: {
			gridId 
		} },
		context: {
			App_SystemPath
		} } ) => prisma( App_SystemPath ).noCodeGridFilters.findMany( {
		where: { gridId },
		orderBy: { idx: 'asc' }
	} ) );

export const getDatasource = createServerFn()
	.middleware( [ envTenantAppMiddleware ] )
	.validator( inquireSearchSchema( {} ) )
	.handler( async ( { data: {
		filters: {
			gridId
		} },
		context: {
			App_SystemPath
		} } ) => prisma( App_SystemPath ).noCodeGrids.findUnique( {
		where: { gridId }
	} ) );