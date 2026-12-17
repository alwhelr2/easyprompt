import { prisma } from '#/db';
import { Prisma } from '#/generated/prisma/client';
import { envTenantAppMiddleware } from '#/middleware';
import { ConfigurationsSearchSchema } from '#/misc/routeSearches';
import type { SCM_Status } from '#/types/misc';
import { createServerFn } from '@tanstack/react-start';

export const getConfigurations = createServerFn()
	.middleware( [ envTenantAppMiddleware ] )
	.validator( ConfigurationsSearchSchema )
	.handler(
		async ( {
			data: {
				page,
				pageSize,
				sortBy: [ sortBy ],
				sortOrder: [ sortOrder ],
				filters
			},
			context: {
				IDEEnv,
		AppEnv,
		App_BaseSchema,
		System_IDE_BaseSchema,
		App_SystemSchema
			}
		} ) => {

			const skip = pageSize ? ( page - 1 ) * pageSize : 0;
			const [ configs, [ { count } ] ] = await prisma( AppEnv ).$transaction( [
				prisma( AppEnv ).$queryRaw<
					( SCM_Status & {
						configuration: string;
						type: string;
						count: bigint;
					} )[]
				>`
				SELECT
					configTable.Configuration AS configuration,
					configTable.Count AS count,
					scm.CheckoutBy AS checkoutBy,
					scm.CurrentPath AS currentPath,
					scm.ProjectId AS projectId,
					scm.Name AS projectName

				FROM
					(
						SELECT
							configs.Configuration,
							COUNT(variables.Variable) AS Count
						FROM
							(
								SELECT
									Configuration
								FROM
									[${ Prisma.raw( IDEEnv ) }].[${ Prisma.raw( System_IDE_BaseSchema ) }].Configurations
									UNION ALL
									(
										SELECT
											appConfigs.Configuration
										FROM
											[${ Prisma.raw( AppEnv ) }].[${ Prisma.raw( App_BaseSchema ) }].Configurations AS appConfigs
											LEFT JOIN
											[${ Prisma.raw( IDEEnv ) }].[${ Prisma.raw( System_IDE_BaseSchema ) }].Configurations AS ideConfigs
											ON appConfigs.Configuration = ideConfigs.Configuration
										WHERE
											ideConfigs.Configuration IS NULL
									)
							) AS configs
							LEFT JOIN
							(
								SELECT
									Variable, Configuration
								FROM
									[${ Prisma.raw( IDEEnv ) }].[${ Prisma.raw( System_IDE_BaseSchema ) }].Configuration_Variables
								WHERE ( ${ filters.filter } = '' OR Variable LIKE CONCAT('%', ${ filters.filter }, '%') OR VariableDescription LIKE CONCAT('%', ${ filters.filter }, '%') )
									UNION ALL
									(
										SELECT
											appConfigVars.Variable,
											appConfigVars.Configuration
										FROM
											[${ Prisma.raw( AppEnv ) }].[${ Prisma.raw( App_BaseSchema ) }].Configuration_Variables AS appConfigVars
											LEFT JOIN
											[${ Prisma.raw( IDEEnv ) }].[${ Prisma.raw( System_IDE_BaseSchema ) }].Configuration_Variables AS ideConfigVars
											ON appConfigVars.Variable = ideConfigVars.Variable
										WHERE
											ideConfigVars.Variable IS NULL AND
											( ${ filters.filter } = '' OR appConfigVars.Variable LIKE CONCAT('%', ${ filters.filter }, '%') OR appConfigVars.VariableDescription LIKE CONCAT('%', ${ filters.filter }, '%') )
									)
							) AS variables
							ON configs.Configuration = variables.Configuration
						GROUP BY
							configs.Configuration
					) AS configTable
					LEFT JOIN [${ Prisma.raw( IDEEnv ) }].[${ Prisma.raw( App_SystemSchema ) }].SCM_Status AS scm
					ON configTable.Configuration = scm.ObjectId
					
				ORDER BY
					${ Prisma.raw( sortBy ) } ${ Prisma.raw( sortOrder ) }

				OFFSET ${ skip } ROWS
						
				FETCH NEXT ${ pageSize } ROWS ONLY
			`,
				prisma( AppEnv ).$queryRaw< {
					count: bigint;
				}[] >`
				SELECT
					COUNT(configTable.Configuration) AS count

				FROM
					(
						SELECT
							configs.Configuration,
							COUNT(variables.Variable) AS Count
						FROM
							(
								SELECT
									Configuration
								FROM
									[${ Prisma.raw( IDEEnv ) }].[${ Prisma.raw( System_IDE_BaseSchema ) }].Configurations
									UNION ALL
									(
										SELECT
											appConfigs.Configuration
										FROM
											[${ Prisma.raw( AppEnv ) }].[${ Prisma.raw( App_BaseSchema ) }].Configurations AS appConfigs
											LEFT JOIN
											[${ Prisma.raw( IDEEnv ) }].[${ Prisma.raw( System_IDE_BaseSchema ) }].Configurations AS ideConfigs
											ON appConfigs.Configuration = ideConfigs.Configuration
										WHERE
											ideConfigs.Configuration IS NULL
									)
							) AS configs
							LEFT JOIN
							(
								SELECT
									Variable, Configuration
								FROM
									[${ Prisma.raw( IDEEnv ) }].[${ Prisma.raw( System_IDE_BaseSchema ) }].Configuration_Variables
								WHERE
									( ${ filters.filter } = '' OR Variable LIKE CONCAT('%', ${ filters.filter }, '%') OR VariableDescription LIKE CONCAT('%', ${ filters.filter }, '%') )
									UNION ALL
									(
										SELECT
											appConfigVars.Variable,
											appConfigVars.Configuration
										FROM
											[${ Prisma.raw( AppEnv ) }].[${ Prisma.raw( App_BaseSchema ) }].Configuration_Variables AS appConfigVars
											LEFT JOIN
											[${ Prisma.raw( IDEEnv ) }].[${ Prisma.raw( System_IDE_BaseSchema ) }].Configuration_Variables AS ideConfigVars
											ON appConfigVars.Variable = ideConfigVars.Variable AND appConfigVars.Configuration = ideConfigVars.Configuration
										WHERE
											ideConfigVars.Variable IS NULL AND
											( ${ filters.filter } = '' OR appConfigVars.Variable LIKE CONCAT('%', ${ filters.filter }, '%') OR appConfigVars.VariableDescription LIKE CONCAT('%', ${ filters.filter }, '%') )
									)
							) AS variables
							ON configs.Configuration = variables.Configuration
						GROUP BY
							configs.Configuration
					) AS configTable
			`
			] );
			const totalRecords = Number( count );
			const totalPages = pageSize ? Math.ceil( totalRecords / pageSize ) : 1;
			return {
				items: configs,
				paging: {
					currentPage: page,
					totalPages,
					hasMore: page < totalPages,
					totalRecords
				}
			};
		}
	);

export const getConfigurationVariables = createServerFn()
	.middleware( [ envTenantAppMiddleware ] )
	.validator( ConfigurationsSearchSchema )
	.handler(
		async ( {
			data: {
				page,
				pageSize,
				sortBy: [ , sortBy ],
				sortOrder: [ , sortOrder ],
				filters
			},
			context: {
				IDEEnv,
				AppEnv,
				App_BaseSchema,
				System_IDE_BaseSchema,
				App_SystemSchema
			}
		} ) => {

			const skip = pageSize ? ( page - 1 ) * pageSize : 0;
			const [ vars, [ { count } ] ] = await prisma( AppEnv ).$transaction( [
				prisma( AppEnv ).$queryRaw<
					( SCM_Status & {
						variable: string;
						cache: string | null;
						variableDescription: string | null;
						variableValue: string | null;
						variableDisplayType: string | null;
						nameValue: string | null;
						variableDataRule: string | null;
					} )[]
				>`
					SELECT
						vars.Variable AS variable,
						varVals.Cache AS cache,
						vars.VariableDescription AS variableDescription,
						varVals.VariableValue AS variableValue,
						vars.VariableDisplayType AS variableDisplayType,
						vars.NameValue AS nameValue,
						vars.VariableDataRule AS variableDataRule,
						scm.CheckoutBy AS checkoutBy,
						scm.CurrentPath AS currentPath,
						scm.ProjectId AS projectId,
						scm.Name AS projectName

					FROM
						(
							SELECT * FROM [${ Prisma.raw( IDEEnv ) }].[${ Prisma.raw( System_IDE_BaseSchema ) }].Configuration_Variables
							UNION ALL SELECT * FROM [${ Prisma.raw( AppEnv ) }].[${ Prisma.raw( App_BaseSchema ) }].Configuration_Variables AS appVars WHERE appVars.Variable NOT IN (
								SELECT
									ideVars.Variable
								FROM
									[${ Prisma.raw( IDEEnv ) }].[${ Prisma.raw( System_IDE_BaseSchema ) }].Configuration_Variables AS ideVars
								WHERE
									ideVars.Variable IS NOT NULL
							)
						) AS vars
						LEFT JOIN [${ Prisma.raw( AppEnv ) }].[${ Prisma.raw( App_BaseSchema ) }].Configuration_Variable_Values AS varVals
						ON vars.Configuration = varVals.Configuration AND vars.Variable = varVals.Variable
						LEFT JOIN [${ Prisma.raw( IDEEnv ) }].[${ Prisma.raw( App_SystemSchema ) }].SCM_Status AS scm
						ON vars.Configuration = scm.ObjectId

					WHERE
						vars.Configuration = ${ filters.configuration } AND
						( ${ filters.filter } = '' OR vars.Variable LIKE CONCAT('%', ${ filters.filter }, '%') OR vars.VariableDescription LIKE CONCAT('%', ${ filters.filter }, '%') )
						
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
						( SELECT * FROM [${ Prisma.raw( AppEnv ) }].[${ Prisma.raw( App_BaseSchema ) }].Configuration_Variables
						UNION ALL SELECT * FROM [${ Prisma.raw( IDEEnv ) }].[${ Prisma.raw( System_IDE_BaseSchema ) }].Configuration_Variables ) AS vars

					WHERE
						vars.Configuration = ${ filters.configuration } AND
						( ${ filters.filter } = '' OR vars.Variable LIKE CONCAT('%', ${ filters.filter }, '%') OR vars.VariableDescription LIKE CONCAT('%', ${ filters.filter }, '%') )
				`
			] );
			const totalRecords = Number( count );
			const totalPages = pageSize ? Math.ceil( totalRecords / pageSize ) : 1;
			return {
				items: vars,
				paging: {
					currentPage: page,
					totalPages,
					hasMore: page < totalPages,
					totalRecords
				}
			};

		}
	);