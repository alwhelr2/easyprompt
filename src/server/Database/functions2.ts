import { prisma } from '#/db';
import { Prisma } from '#/generated/prisma/client';
import { envTenantAppMiddleware } from '#/middleware';
import type { InquireSearch } from '#/types/misc';
import { createServerFn } from '@tanstack/react-start';

// Used in DatasourceDesigner
export const getDatabaseConnectionInstances = createServerFn()
	.middleware( [ envTenantAppMiddleware ] )
	.handler( async ( { context: {
		Connector_SystemPath
	} } ) => prisma( Connector_SystemPath ).connectionInstances.findMany( {
		where: { connection: 'Database' }
	} ) );

export const getTablePaths = createServerFn()
	.middleware( [ envTenantAppMiddleware ] )
	.validator( ( data: { tablePath: string; connectionInstance: string; } ) => data )
	.handler( async ( { data: {
		tablePath,
		connectionInstance
	}, context: {
		ServerType,
		AppEnv,
		App_BasePath,
		App_DataPath,
		App_SystemPath,
		Connector_SystemPath,
		ConnectionInstanceToPath
	} } ) => {

		let schemaNameFromId: string | undefined = undefined;
		const schemaNameNeeded =
			ServerType === 'MS' &&
			tablePath.length > 0 &&
			tablePath.replace( /[0-9]/g, '' ) === '';

		if ( schemaNameNeeded ) {

			const [ { Name } ] = await getPrisma( ConnectionInstanceToPath[ connectionInstance ] ).$queryRaw< {
				Id: string;
				Name: string;
			}[] >`
				SELECT
					schema_id AS Id,
					name AS Name
				FROM
					sys.schemas s
				WHERE
					s.schema_id = ${ tablePath }
			`;
			schemaNameFromId = Name;

		}

	    const tablePaths = ( await getPrisma( ConnectionInstanceToPath[ connectionInstance ] ).$queryRaw<
			{ Name: string; Path: string; Connection: string; Instance: string; Priority: string; }[]
		>`
			WITH tablePaths AS (
				SELECT 'Base' AS Name, ${ App_BasePath } AS Path, 'Database' AS Connection, 'Application' AS Instance, 1 AS Priority
				UNION
				SELECT 'Data' AS Name, ${ App_DataPath } AS Path, 'Database' AS Connection, 'Application' AS Instance, 1 AS Priority
				UNION
				SELECT 'System' AS Name, ${ App_SystemPath } AS Path, 'Database' AS Connection, 'Application' AS Instance, 1 AS Priority
				UNION
				SELECT Name, Path, Connection, Instance,
					IIF(Name IN ('Base', 'Control', 'Data', 'System'), 0, -1) AS Priority
				FROM ${ Prisma.raw( Connector_SystemPath ) }.Connection_Instance_Database_TablePaths
			)

			SELECT
				*
			FROM
				tablePaths
			WHERE
				Connection = 'Database'
				AND (
					Instance = ${ connectionInstance }
					OR (
						${ connectionInstance } = ''
						AND (
							${ tablePath } = CONCAT('(', RTRIM(Name), ')')
							OR Path LIKE CONCAT('%', ${ tablePath }, '%')
						)
					)
				)
			ORDER BY
				Priority DESC, Name
		` ).map( ( tblPath ) => {

			const { Name, Path, Connection, Instance, Priority } = tblPath;
			
			const pathParts = Path.split( '.' );
			const serverName = pathParts.length > 1 ? pathParts[ 0 ] : '';
			const schemaName = pathParts.length > 1 ? pathParts.slice( 1 ).join( '.' ) : Path;

			const parsedType = Name.replace( /^.*_/, '' ).toLowerCase();

			const pathType =
				parsedType === 'base' ? 'Base' :
				parsedType === 'data' ? 'Data' :
				parsedType === 'system' ? 'System' :
				'';

			const matches =
				schemaName === schemaNameFromId ||
				`(${ Name })` === tablePath ||
				Name === tablePath ||
				schemaName === tablePath ||
				Path === tablePath;

			return {
				Name,
				Type: pathType,
				Path,
				Connection,
				Instance,
				Priority,
				Server: serverName,
				Schema: schemaName,
				Matches: matches ? 'True' : 'False'
			};

		} );

		const match = tablePaths.find( ( { Matches } ) => Matches === 'True' );
		return {
			tablePaths,
			connectionInstance: connectionInstance !== '' ? connectionInstance : tablePaths.find( ( { Instance } ) => Instance !== '' )?.Instance,
			matchedPath: match?.Path,
			matchedPathType: match?.Type,
			dbName: match ? match.Server : tablePaths.find( ( { Server } ) => Server !== '' )?.Server
		};

	} );

export const getTableNames = createServerFn()
	.middleware( [ envTenantAppMiddleware ] )
	.validator( ( data: InquireSearch ) => data )
	.handler( async ( {
		data: {
			filters: {
				connectionInstance,
				schema,
				tableNameFilter,
				allowBlank,
				columnName,
				columnType,
				columnApplyToTables,
				indexFilter,
				recordsFilter,
				tableNameExact
			},
			page,
			pageSize,
			sortBy: [ sortBy ],
			sortOrder: [ sortOrder ]
		}
	} ) => {

		const {
			tablePaths,
			dbName
		} = await getTablePaths( { data: {
			tablePath: schema,
			connectionInstance
		} } );

		const dbNamePrefix = dbName ? `${ dbName }.` : '';
		

	} );