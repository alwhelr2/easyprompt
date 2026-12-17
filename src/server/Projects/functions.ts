import { envTenantAppMiddleware } from '#/middleware';
import { createServerFn } from '@tanstack/react-start';
import { prisma } from '#/db';
import {
	Prisma,
	type NoCode_Jobs,
	type NoCodeTasks,
	type ScmNoCodeProjects,
	type ScmObjectType
} from '#/generated/prisma/client';
import type { SCM_Status } from '#/types/misc';
import { JobsSearchSchema, ProjectsHistorySearchSchema, ProjectsSearchSchema, SCMObjectTypesSearchSchema, TasksSearchSchema } from '#/misc/routeSearches';

export const getSCMObjectTypes = createServerFn()
	.middleware( [ envTenantAppMiddleware ] )
	.validator( SCMObjectTypesSearchSchema )
	.handler( async ( { data: {
		pageSize,
		sortBy: [ sortBy ],
		sortOrder: [ sortOrder ],
		page
	}, context: {
		System_IDE_SystemSchema,
		IDEEnv
	} } ) => {

		const allowedTypes = [ 'Authorization', 'BPFormWidget', 'DatabaseTable', 'EP_Application_Process', 'EP_BatchJob', 'EP_Configuration', 'EP_Configuration_Variable', 'EP_Connection_Instance', 'EP_HtmlContent', 'EP_REST_Resource', 'EP_REST_Resource_Verb', 'File', 'Folder', 'IdentityProvider', 'IdentityProvider_Process', 'IdentityProvider_Variable', 'Interface', 'Method', 'ObjectList', 'Role', 'Table', 'Template', 'UserProperties', 'Webpage', 'Widget', 'BusinessProcess', 'BusinessProcessCategory', 'Menu', 'MenuItem', 'MVC_View', 'NameValue', 'NoCode_Grid' ];
		const unallowedTypes = [ 'Function_Category', 'Function_Subcategory', 'Interface', 'MVC_View' ];
		const skip = pageSize ? ( page - 1 ) * pageSize : 0;
		const [ objectTypes, [ { count } ] ] = await prisma( IDEEnv ).$transaction( [
			prisma( IDEEnv ).$queryRaw< Partial< ScmObjectType >[] >`
				SELECT
					objectTypes.ObjectType AS objectType,
					objectTypes.Description AS description,
					objectTypes.PageName AS pageName

				FROM
					[${ Prisma.raw( IDEEnv ) }].[${ Prisma.raw( System_IDE_SystemSchema ) }].SCM_ObjectTypes AS objectTypes

				WHERE
					COALESCE(objectTypes.Architecture, '') != 'MVC' AND
					COALESCE(objectTypes.SystemOnly, '') IN ('', 'False') AND
					objectTypes.NoCodeAllowAddNew = 'True' AND
					objectTypes.ObjectType NOT IN (${ Prisma.join( unallowedTypes ) }) AND
					objectTypes.ObjectType IN (${ Prisma.join( allowedTypes ) }) AND
					objectTypes.DesignMode != 'IDE'
					
				ORDER BY
					CAST(${ Prisma.raw( sortBy ) } AS VARCHAR(MAX)) ${ Prisma.raw( sortOrder ) }

				OFFSET ${ skip } ROWS
						
				FETCH NEXT ${ pageSize } ROWS ONLY
			`,
			prisma( IDEEnv ).$queryRaw< {
				count: number;
			}[] >`
				SELECT
					COUNT(*) AS count

				FROM
					[${ Prisma.raw( IDEEnv ) }].[${ Prisma.raw( System_IDE_SystemSchema ) }].SCM_ObjectTypes AS objectTypes

				WHERE
					COALESCE(objectTypes.Architecture, '') != 'MVC' AND
					COALESCE(objectTypes.SystemOnly, '') IN ('', 'False') AND
					objectTypes.NoCodeAllowAddNew = 'True' AND
					objectTypes.ObjectType NOT IN (${ Prisma.join( unallowedTypes ) }) AND
					objectTypes.ObjectType IN (${ Prisma.join( allowedTypes ) }) AND
					objectTypes.DesignMode != 'IDE'
			`
		] );
		const totalRecords = Number( count );
		const totalPages = pageSize ? Math.ceil( totalRecords / pageSize ) : 1;
		return {
			items: objectTypes,
			paging: {
				currentPage: page,
				totalPages,
				hasMore: page < totalPages,
				totalRecords
			}
		};

	} );

export const getProjects = createServerFn()
	.middleware( [ envTenantAppMiddleware ] )
	.validator( ProjectsHistorySearchSchema.or( ProjectsSearchSchema ) )
	.handler(
		async ( {
			data: {
				filters,
				pageSize,
				sortBy: [ sortBy ],
				sortOrder: [ sortOrder ],
				page
			},
			context: {
				App_SystemSchema,
				IDEEnv
			}
		} ) => {

			const skip = pageSize ? ( page - 1 ) * pageSize : 0;
			const orderBy = sortBy ? `${ sortBy } ${ sortOrder }` : `(SELECT NULL)`;
			const [ projects, [ { count } ] ] = await prisma( IDEEnv ).$transaction( [
				prisma( IDEEnv ).$queryRaw<
					( Partial< ScmNoCodeProjects > & {
						datePromotedToPD: string | null;
						matchedObjects: {
							objectName: string;
							objectType: string;
						}[];
						matchedObjectCount: number;
					} )[]
				>`
					SELECT
						*
					FROM (
						SELECT
							projs.ProjectId AS projectId,
							projs.CreatedOn AS createdOn,
							projs.Name AS name,
							projs.UpdatedBy AS updatedBy,
							projs.UpdatedOn AS updatedOn,
							projs.CreatedBy AS createdBy,
							projs.Owner AS owner,
							projs.CurrentPath AS currentLocation,
							projs.CurrentPath AS currentPath,
							projs.ProjectExternalId AS projectExternalId,
							projs.Description AS description,
							CASE
								WHEN RTRIM(projs.CurrentPath) = 'PD' THEN (
									SELECT MAX(ncpph2.CreatedOn)
									FROM [${ Prisma.raw( IDEEnv ) }].[${ Prisma.raw( App_SystemSchema ) }].SCM_NoCode_Project_Path_History ncpph2
									WHERE ncpph2.ProjectId = projs.ProjectId
										AND RTRIM(ncpph2.Path) = 'PD'
								)
								ELSE NULL
							END AS datePromotedToPD,
							-- names of the objects matching the filter (empty array when no filter)
							COALESCE(
								(
									SELECT
										RTRIM(ncpo.ObjectName) AS objectName,
										RTRIM(ncpo.ObjectType) AS objectType
									FROM [${ Prisma.raw( IDEEnv ) }].[${ Prisma.raw( App_SystemSchema ) }].SCM_NoCode_Project_Objects ncpo
									WHERE ncpo.ProjectId = projs.ProjectId
										AND ${ filters.objectName } != ''
										AND ncpo.ObjectName LIKE CONCAT('%', ${ filters.objectName }, '%')
									ORDER BY ncpo.ObjectName
									FOR JSON PATH
								),
								'[]'
							) AS matchedObjects,
							-- count of matching objects (sortable)
							(
								SELECT COUNT(*)
								FROM [${ Prisma.raw( IDEEnv ) }].[${ Prisma.raw( App_SystemSchema ) }].SCM_NoCode_Project_Objects ncpo2
								WHERE ncpo2.ProjectId = projs.ProjectId
									AND ${ filters.objectName } != ''
									AND ncpo2.ObjectName LIKE CONCAT('%', ${ filters.objectName }, '%')
							) AS matchedObjectCount

						FROM
							[${ Prisma.raw( IDEEnv ) }].[${ Prisma.raw( App_SystemSchema ) }].SCM_NoCode_Projects AS projs

						WHERE
							( ${ filters.projectId } = '' OR projs.ProjectId = ${ filters.projectId } ) AND
							( ${ filters.includeFinishedProjects } = 'True' OR projs.CurrentPath != 'PD' ) AND
							( ${ filters.filter } = '' OR projs.Name LIKE CONCAT('%', ${ filters.filter }, '%') OR projs.Description LIKE CONCAT('%', ${ filters.filter }, '%') OR projs.ProjectId LIKE CONCAT('%', ${ filters.filter }, '%') ) AND
							( ${ filters.currentEnv } = '' or projs.CurrentPath = ${ filters.currentEnv } ) AND
							(
								${ filters.objectName } = '' OR
								EXISTS (
									SELECT 1
									FROM [${ Prisma.raw( IDEEnv ) }].[${ Prisma.raw( App_SystemSchema ) }].SCM_NoCode_Project_Objects ncpo3
									WHERE ncpo3.ProjectId = projs.ProjectId
										AND ncpo3.ObjectName LIKE CONCAT('%', ${ filters.objectName }, '%')
								)
							)
					) t
					ORDER BY
						${ Prisma.raw( orderBy ) }

					OFFSET ${ skip } ROWS
					
					FETCH NEXT ${ pageSize } ROWS ONLY
				`,
				prisma( IDEEnv ).$queryRaw< {
					count: bigint;
				}[] >`
					SELECT
						COUNT(*) AS count

					FROM
						[${ Prisma.raw( IDEEnv ) }].[${ Prisma.raw( App_SystemSchema ) }].SCM_NoCode_Projects AS projs

					WHERE
						( ${ filters.projectId } = '' OR projs.ProjectId = ${ filters.projectId } ) AND
						( ${ filters.includeFinishedProjects } = 'True' OR projs.CurrentPath != 'PD' ) AND
						( ${ filters.filter } = '' OR projs.Name LIKE CONCAT('%', ${ filters.filter }, '%') OR projs.Description LIKE CONCAT('%', ${ filters.filter }, '%') OR projs.ProjectId LIKE CONCAT('%', ${ filters.filter }, '%') ) AND
						( ${ filters.currentEnv } = '' or projs.CurrentPath = ${ filters.currentEnv } ) AND
						(
							${ filters.objectName } = '' OR
							EXISTS (
								SELECT 1
								FROM [${ Prisma.raw( IDEEnv ) }].[${ Prisma.raw( App_SystemSchema ) }].SCM_NoCode_Project_Objects ncpo3
								WHERE ncpo3.ProjectId = projs.ProjectId
									AND ncpo3.ObjectName LIKE CONCAT('%', ${ filters.objectName }, '%')
							)
						)
				`
			] );
			const totalRecords = Number( count );
			const totalPages = pageSize ? Math.ceil( totalRecords / pageSize ) : 1;
			return {
				items: projects,
				paging: {
					currentPage: page,
					totalPages,
					hasMore: page < totalPages,
					totalRecords
				}
			};
		}

	);

export const getProjectObjects = createServerFn()
	.middleware( [ envTenantAppMiddleware ] )
	.validator( ( data: { projectId: string } ) => data )
	.handler( async ( { data: {
		projectId
	}, context: {
		IDE_App_SystemPath
	} } ) =>
		prisma( IDE_App_SystemPath ).scmNoCodeProjectObjects.findMany( {
			where: { projectId }
		} )
	);

export const getProjectHistory = createServerFn()
	.middleware( [ envTenantAppMiddleware ] )
	.validator( ( data: { projectId: string } ) => data )
	.handler( async ( { data: {
		projectId
	}, context: {
		IDE_App_SystemPath
	} } ) =>
		prisma( IDE_App_SystemPath ).scmNoCodeProjectPathHistory.findMany( {
			where: { projectId }
		} )
	);

export const getJobs = createServerFn()
	.middleware( [ envTenantAppMiddleware ] )
	.validator( JobsSearchSchema )
	.handler(
		async ( { data: {
			filters,
			pageSize,
			sortBy: [ sortBy ],
			sortOrder: [ sortOrder ],
			page
		}, context: {
			App_BaseSchema,
			IDEEnv
		} } ) => {

			const skip = pageSize ? ( page - 1 ) * pageSize : 0;
			const [ jobs, [ { count } ] ] = await prisma( IDEEnv ).$transaction( [
				prisma( IDEEnv ).$queryRaw<
					( SCM_Status & Partial< NoCode_Jobs > )[]
				>`
					SELECT
						ncJobs.Archived AS archived,
						ncJobs.Description AS description,
						ncJobs.JobId AS jobId,
						ncJobs.Name AS name

					FROM
						[${ Prisma.raw( IDEEnv ) }].[${ Prisma.raw( App_BaseSchema ) }].NoCode_Jobs AS ncJobs

					WHERE
						( ${ filters.archive } = '' OR
						( ${ filters.archive } = 'True' AND ncJobs.Archived IN ( 'True', 'False' ) ) OR
						ncJobs.Archived = 'False' )
						
					ORDER BY
						${ Prisma.raw( sortBy ) } ${ Prisma.raw( sortOrder ) }

					OFFSET ${ skip } ROWS
							
					FETCH NEXT ${ pageSize } ROWS ONLY
				`,
				prisma( IDEEnv ).$queryRaw< {
					count: bigint;
				}[] >`
					SELECT
						COUNT(*) AS count

					FROM
						[${ Prisma.raw( IDEEnv ) }].[${ Prisma.raw( App_BaseSchema ) }].NoCode_Jobs AS ncJobs

					WHERE
						( ${ filters.archive } = '' OR
						( ${ filters.archive } = 'True' AND ncJobs.Archived IN ( 'True', 'False' ) ) OR
						ncJobs.Archived = 'False' )
				`
			] );
			const totalRecords = Number( count );
			const totalPages = pageSize ? Math.ceil( totalRecords / pageSize ) : 1;
			return {
				items: jobs,
				paging: {
					currentPage: page,
					totalPages,
					hasMore: page < totalPages,
					totalRecords
				}
			};
		}

	);

export const getTasks = createServerFn()
	.middleware( [ envTenantAppMiddleware ] )
	.validator( TasksSearchSchema )
	.handler(
		async ( { data: { 
			sortBy: [ sortBy ],
			sortOrder: [ sortOrder ],
			page,
			pageSize
		}, context: {
			IDEEnv,
			App_SystemSchema,
			App_BaseSchema
		} } ) => {

			const skip = pageSize ? ( page - 1 ) * pageSize : 0;
			const [ tasks, [ { count } ] ] = await prisma( IDEEnv ).$transaction( [
				prisma( IDEEnv ).$queryRaw<
					( Partial< Omit< NoCodeTasks, 'estimatedHours' > > & { jobName: string; } )[]
				>`
					SELECT
						tasks.Type AS type,
						tasks.Status AS status,
						jobs.Name AS jobName,
						tasks.TaskNumber AS taskNumber,
						tasks.AssignedTo AS assignedTo,
						tasks.Description AS description,
						tasks.TaskName AS taskName,
						FORMAT(tasks.CreatedOn, 'MM/dd/yyyy hh:mm:ss tt') AS createdOn,
						FORMAT(tasks.UpdatedOn, 'MM/dd/yyyy hh:mm:ss tt') AS updatedOn,
						tasks.CreatedBy AS createdBy,
						tasks.ReferenceNumber AS referenceNumber,
						tasks.Priority as priority,
						tasks.HighPriority AS highPriority

					FROM
						[${ Prisma.raw( IDEEnv ) }].[${ Prisma.raw( App_SystemSchema ) }].NoCode_Tasks AS tasks LEFT OUTER JOIN
						[${ Prisma.raw( IDEEnv ) }].[${ Prisma.raw( App_BaseSchema ) }].NoCode_Jobs AS jobs
						ON tasks.JobId = jobs.JobId
						
					ORDER BY
						${ Prisma.raw( sortBy ) } ${ Prisma.raw( sortOrder ) }

					OFFSET ${ skip } ROWS
									
					FETCH NEXT ${ pageSize } ROWS ONLY
				`,
				prisma( IDEEnv ).$queryRaw< {
					count: bigint;
				}[] >`
					SELECT
						COUNT(*) AS count

					FROM
						[${ Prisma.raw( IDEEnv ) }].[${ Prisma.raw( App_SystemSchema ) }].NoCode_Tasks AS tasks
				`
			] );
			const totalRecords = Number( count );
			const totalPages = pageSize ? Math.ceil( totalRecords / pageSize ) : 1;
			return {
				items: tasks,
				paging: {
					currentPage: page,
					totalPages,
					hasMore: page < totalPages,
					totalRecords
				}
			};

	} );