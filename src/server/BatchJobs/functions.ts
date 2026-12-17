import { envTenantAppMiddleware } from '#/middleware';
import { createServerFn } from '@tanstack/react-start';
import { Prisma, type BatchJobs } from '#/generated/prisma/client';
import { prisma } from '#/db';
import type { SCM_Status } from '#/types/misc';
import { BatchJobsSearchSchema } from '#/misc/routeSearches';

export const getBatchJobs = createServerFn()
	.middleware( [ envTenantAppMiddleware ] )
	.validator( BatchJobsSearchSchema )
	.handler( async ( { data: {
		filters,
		page,
		sortBy: [ sortBy ],
		sortOrder: [ sortOrder ],
		pageSize
	},
	context: {
		AppEnv,
		IDEEnv,
		App_BaseSchema,
		App_SystemSchema
	} } ) => {

		const skip = pageSize ? ( page - 1 ) * pageSize : 0;
		const [ batchjobs, [ { count } ] ] = await prisma( AppEnv ).$transaction( [
			prisma( AppEnv ).$queryRaw<
				( SCM_Status & Partial< BatchJobs > & {
					schedule: string;
				} )[]
			>`
			SELECT
				bj.Description AS description,
				bj.BatchJobId AS batchJobId,
				bj.Enabled AS enabled,
				bj.LastRunDateTime AS lastRunDateTime,
				bj.Name AS name,
				bj.AppServerName AS appServerName,
				bj.DesignMode AS designMode,
				CASE
					WHEN bs.Run = 'Daily' THEN
						CONCAT('Run Daily at ', timeQ.val, repeatQ.val)

					WHEN bs.Run = 'Weekly' THEN
						CONCAT(
							'Run Weekly on ',
							CASE bs.DayOfWeek
								WHEN 0 THEN 'Sunday'
								WHEN 1 THEN 'Monday'
								WHEN 2 THEN 'Tuesday'
								WHEN 3 THEN 'Wednesday'
								WHEN 4 THEN 'Thursday'
								WHEN 5 THEN 'Friday'
								WHEN 6 THEN 'Saturday'
							END,
							' at ',
							timeQ.val,
							repeatQ.val
						)

					WHEN bs.Run = 'Monthly' THEN
						CONCAT(
							'Run Monthly on the ',
							bs.[Day],
							CASE
								WHEN bs.[Day] % 100 BETWEEN 11 AND 13 THEN 'th'
								WHEN bs.[Day] % 10 = 1 THEN 'st'
								WHEN bs.[Day] % 10 = 2 THEN 'nd'
								WHEN bs.[Day] % 10 = 3 THEN 'rd'
								ELSE 'th'
							END,
							' at ',
							timeQ.val,
							repeatQ.val
						)

					WHEN bs.Run = 'Yearly' THEN
						CONCAT(
							'Run Yearly on ',
							CONVERT(VARCHAR(10), bs.[Date], 23),
							' at ',
							timeQ.val,
							repeatQ.val
						)

					WHEN bs.Run = 'Once' THEN
						CONCAT(
							'Run Once on ',
							CONVERT(VARCHAR(10), bs.[Date], 23),
							' at ',
							timeQ.val,
							repeatQ.val
						)

					ELSE 'No Schedule'
				END AS schedule,
				scm.CheckoutBy AS checkoutBy,
				scm.CurrentPath AS currentPath,
				scm.ProjectId AS projectId,
				scm.Name AS projectName

			FROM
				[${ Prisma.raw( AppEnv ) }].[${ Prisma.raw( App_BaseSchema ) }].BatchJobs bj

				LEFT JOIN [${ Prisma.raw( AppEnv ) }].[${ Prisma.raw( App_BaseSchema ) }].BatchJob_Schedules bs
					ON bj.BatchJobId = bs.BatchJobId

				LEFT JOIN [${ Prisma.raw( IDEEnv ) }].[${ Prisma.raw( App_SystemSchema ) }].SCM_Status AS scm
					ON bj.BatchJobId = scm.ObjectId

				CROSS APPLY (
					SELECT
						CASE
							WHEN bs.[Repeat] = 'True' THEN
								CONCAT(
									' Repeat every ',
									bs.RepeatHours,
									' hour',
									CASE WHEN bs.RepeatHours = 1 THEN '' ELSE 's' END,
									' and ',
									bs.RepeatMinutes,
									' minute',
									CASE WHEN bs.RepeatMinutes = 1 THEN '' ELSE 's' END
								)
							ELSE ''
						END AS val
				) AS repeatQ

				CROSS APPLY (
					SELECT
						CONCAT(
							bs.StartHour,
							':',
							RIGHT(CONCAT('0', bs.StartMinute), 2)
						) AS val
				) AS timeQ

			WHERE
				( ${ filters.filter } = '' OR bj.Name LIKE CONCAT('%', ${ filters.filter }, '%') ) AND
				( ${ filters.designMode } = '' OR bj.DesignMode = ${ filters.designMode } )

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
				${ Prisma.raw( App_BaseSchema ) }.BatchJobs bj

			WHERE
				( ${ filters.filter } = '' OR bj.Name LIKE CONCAT('%', ${ filters.filter }, '%') ) AND
				( ${ filters.designMode } = '' OR bj.DesignMode = ${ filters.designMode } )
		`
		] );
		const totalRecords = Number( count );
		const totalPages = pageSize ? Math.ceil( totalRecords / pageSize ) : 1;
		return {
			items: batchjobs,
			paging: {
				currentPage: page,
				totalPages,
				hasMore: page < totalPages,
				totalRecords
			}
		};

	} );