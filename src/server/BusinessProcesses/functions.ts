import { prisma } from '#/db';
import { Prisma, type BpEntity, type BpForms, type BusinessProcess, type Entity, type MvcViews, type BusinessProcessCategories } from '#/generated/prisma/client';
import { envTenantAppMiddleware } from '#/middleware';
import { inquireSearchSchema } from '#/schemas/misc';
import { createServerFn } from '@tanstack/react-start';
import type { SCM_Status } from '#/types/misc';
import { BusinessProcessCategoryListSearchSchema, BusinessProcessesSearchSchema } from '#/misc/routeSearches';

export const getBusinessProcesses = createServerFn()
	.middleware( [ envTenantAppMiddleware ] )
	.validator( BusinessProcessesSearchSchema )
	.handler( async ( { data: {
		page,
		pageSize,
		filters,
		sortBy: [ sortBy ],
		sortOrder: [ sortOrder ]
	}, context: {
		IDEEnv,
		AppEnv,
		App_SystemSchema
	} } ) => {

		const skip = pageSize ? ( page - 1 ) * pageSize : 0;
		const [ bps, [ { count } ] ] = await prisma( AppEnv ).$transaction( [
			prisma( AppEnv ).$queryRaw< ( SCM_Status & Partial< BusinessProcess > & {
				category: string | null;
			} )[] >`
				SELECT
					bp.ProcessName AS processName,
					bp.ProcessId AS processId,
					bp.ProcessDescription AS processDescription,
					bp.EntityAction AS data,
					( SELECT Name FROM [${ Prisma.raw( AppEnv ) }].[${ Prisma.raw( App_SystemSchema ) }].BusinessProcessCategories bpcs WHERE bpcs.CategoryCodeId = bp.Category ) AS category,
					scm.CheckoutBy AS checkoutBy,
					scm.CurrentPath AS currentPath,
					scm.ProjectId AS projectId,
					scm.Name AS projectName

				FROM
					[${ Prisma.raw( AppEnv ) }].[${ Prisma.raw( App_SystemSchema ) }].BusinessProcess bp LEFT JOIN
					[${ Prisma.raw( IDEEnv ) }].[${ Prisma.raw( App_SystemSchema ) }].SCM_Status AS scm
					ON bp.ProcessId = scm.ObjectId

				WHERE
					( ${ filters.filter } = '' OR ProcessName LIKE CONCAT('%', ${ filters.filter }, '%') OR ProcessDescription LIKE CONCAT('%', ${ filters.filter }, '%') ) AND
					( ${ filters.category } = '' OR bp.Category = ${ filters.category } OR
						( SELECT Name FROM [${ Prisma.raw( AppEnv ) }].[${ Prisma.raw( App_SystemSchema ) }].BusinessProcessCategories bpcs WHERE bpcs.CategoryCodeId = bp.Category ) LIKE CONCAT('%', ${ filters.category }, '%') OR
						( SELECT Description FROM [${ Prisma.raw( AppEnv ) }].[${ Prisma.raw( App_SystemSchema ) }].BusinessProcessCategories bpcs WHERE bpcs.CategoryCodeId = bp.Category ) LIKE CONCAT('%', ${ filters.category }, '%')
					)
					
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
				[${ Prisma.raw( AppEnv ) }].[${ Prisma.raw( App_SystemSchema ) }].BusinessProcess

			WHERE
				( ${ filters.filter } = '' OR ProcessName LIKE CONCAT('%', ${ filters.filter }, '%') OR ProcessDescription LIKE CONCAT('%', ${ filters.filter }, '%') ) AND
				( ${ filters.category } = '' OR Category = ${ filters.category } )
		`
		] );
		const totalRecords = Number( count );
		const totalPages = pageSize ? Math.ceil( totalRecords / pageSize ) : 1;
		return {
			items: bps,
			paging: {
				currentPage: page,
				totalPages,
				hasMore: page < totalPages,
				totalRecords
			}
		};

	} );

export const getBusinessProcessCategories = createServerFn()
	.middleware( [ envTenantAppMiddleware ] )
	.validator( BusinessProcessCategoryListSearchSchema )
	.handler( async ( { data: {
		page,
		pageSize,
		sortBy: [ sortBy ],
		sortOrder: [ sortOrder ],
		filters
	}, context: {
		IDEEnv,
		AppEnv,
		App_SystemSchema
	} } ) => {

		const skip = pageSize ? ( page - 1 ) * pageSize : 0;
		const [ bpCategories, [ { count } ] ] = await prisma( AppEnv ).$transaction( [
			prisma( AppEnv ).$queryRaw<
				( SCM_Status & Partial< BusinessProcessCategories > )[]
			>`
			SELECT
				bpc.Name AS name,
				bpc.Description AS description,
				bpc.CategoryCodeId AS categoryCodeId,
				scm.CheckoutBy AS checkoutBy,
				scm.CurrentPath AS currentPath,
				scm.ProjectId AS projectId,
				scm.Name AS projectName

			FROM
				[${ Prisma.raw( AppEnv ) }].[${ Prisma.raw( App_SystemSchema ) }].BusinessProcessCategories bpc LEFT JOIN
				[${ Prisma.raw( IDEEnv ) }].[${ Prisma.raw( App_SystemSchema ) }].SCM_Status AS scm
				ON bpc.CategoryCodeId = scm.ObjectId

			WHERE
				( ${ filters.filter } = '' OR
				bpc.Name LIKE CONCAT('%', ${ filters.filter }, '%') OR
				bpc.Description LIKE CONCAT('%', ${ filters.filter }, '%') )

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
				${ Prisma.raw( App_SystemSchema ) }.BusinessProcessCategories bpc

			WHERE
				( ${ filters.filter } = '' OR
				bpc.Name LIKE CONCAT('%', ${ filters.filter }, '%') OR
				bpc.Description LIKE CONCAT('%', ${ filters.filter }, '%') )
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
			items: bpCategories
		};

	} );

export const getBusinessProcess = createServerFn()
	.middleware( [ envTenantAppMiddleware ] )
	.validator( inquireSearchSchema( { defaultFilters: { processId: '' } } ) )
	.handler( async ( { data: {
		filters: { processId }
		},
		context: {
			App_SystemSchema,
			AppEnv
		} } ) => prisma( AppEnv ).$queryRaw< Partial< BusinessProcess[] > >`
		SELECT
			bp.ProcessId AS processId,
			bp.ProcessName AS processName,
			bp.ProcessDescription AS processDescription,
			bp.WorkflowId AS workflowId,
			bp.WBDSId AS wbdsId,
			bpc.Name AS category

		FROM
			[${ Prisma.raw( AppEnv ) }].[${ Prisma.raw( App_SystemSchema ) }].BusinessProcess AS bp
			LEFT JOIN
			[${ Prisma.raw( AppEnv ) }].[${ Prisma.raw( App_SystemSchema ) }].BusinessProcessCategories AS bpc
			ON bp.Category = bpc.CategoryCodeId

		WHERE
			bp.ProcessId = ${ processId }
	` );

export const getBusinessProcessForms = createServerFn()
	.middleware( [ envTenantAppMiddleware ] )
	.validator( inquireSearchSchema( { defaultFilters: { searchText: '', processId: '' } } ) )
	.handler( async ( { data: {
			filters
		}, context: {
			AppEnv,
			App_SystemSchema
		} } ) => prisma( AppEnv ).$queryRaw< Partial< BpForms & MvcViews >[] >`
		SELECT
			bpForm.ProcessId AS processId,
			bpForm.FormId AS formId,
			bpForm.FormName AS formName,
			bpForm.FormDescription AS formDescription,
			bpForm.Usage AS usage,
			bpForm.FormType AS formType,
			bpForm.ViewId AS viewId,
			mvcView.UIType AS uiType,
			mvcView.ViewName AS viewName,
			mvcView.Description AS description,
			mvcView.MenuDescription AS menuDescription

		FROM
			[${ Prisma.raw( AppEnv ) }].[${ Prisma.raw( App_SystemSchema ) }].BP_Forms AS bpForm
			LEFT JOIN
			[${ Prisma.raw( AppEnv ) }].[${ Prisma.raw( App_SystemSchema ) }].MVC_Views as mvcView
			ON bpForm.ViewId = mvcView.ViewId

		WHERE
			bpForm.ProcessId = ${ filters.processId } AND (
				${ filters.searchText } = '' OR
				bpForm.FormName LIKE CONCAT('%', ${ filters.searchText }, '%') OR
				bpForm.FormDescription LIKE CONCAT('%', ${ filters.searchText }, '%')
			)
	` );

export const getBusinessProcessEntities = createServerFn()
	.middleware( [ envTenantAppMiddleware ] )
	.validator( inquireSearchSchema( { defaultFilters: { processId: '' } } ) )
	.handler( async ( { data: {
		filters
		}, context: {
			AppEnv,
			App_SystemSchema
		} } ) => prisma( AppEnv ).$queryRaw< Partial< BpEntity & Entity >[] >`
		SELECT
			bpEntities.EntityId AS entityId,
			bpEntities.ProcessId AS processId,
			ProcessEntityId AS processEntityId,
			ProcessEntityName AS processEntityName,
			EntityName AS entityName,
			EntityDescription AS entityDescription,
			TableName AS tableName,
			ProcessEntityType AS processEntityType

		FROM
			[${ Prisma.raw( AppEnv ) }].[${ Prisma.raw( App_SystemSchema ) }].BP_Entity AS bpEntities
			LEFT JOIN
			[${ Prisma.raw( AppEnv ) }].[${ Prisma.raw( App_SystemSchema ) }].Entity AS entities
			ON bpEntities.EntityId = entities.EntityId AND bpEntities.ProcessId = entities.ProcessId

		WHERE
			bpEntities.ProcessId = ${ filters.processId }
	` );

export const getBusinessProcessEmailTemplates = createServerFn()
	.middleware( [ envTenantAppMiddleware ] )
	.validator( inquireSearchSchema( { defaultFilters: { processId: '' } } ) )
	.handler( async ( { data: {
		filters: {
			processId
		} },
		context: {
			App_SystemPath
		} } ) => prisma( App_SystemPath ).bpEmailTemplates.findMany( {
		where: { processId }
	} ) );

export const getBusinessProcessGroups = createServerFn()
	.middleware( [ envTenantAppMiddleware ] )
	.validator( inquireSearchSchema( { defaultFilters: { workflowId: '' } } ) )
	.handler( async ( { data: {
		filters: {
			workflowId
		} },
		context: {
			App_BasePath
		} } ) => prisma( App_BasePath ).workflow_Roles.findMany( {
		where: { workflowId }
	} ) );