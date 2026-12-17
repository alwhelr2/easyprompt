import { envTenantAppMiddleware } from '#/middleware';
import { createServerFn } from '@tanstack/react-start';
import { prisma } from '#/db';
import { Prisma } from '#/generated/prisma/client';
import { ReadUpdateDatabaseRecordsSearchSchema, ViewDatabaseTablesSearchSchema } from '#/misc/routeSearches';

// Used in DatasourceDesigner
export const getDatabaseConnectionInstances = createServerFn()
	.middleware( [ envTenantAppMiddleware ] )
	.handler( async ( { context: {
		Connector_SystemPath
	} } ) => prisma( Connector_SystemPath ).connectionInstances.findMany( {
		where: { connection: 'Database' }
	} ) );

export const getTables = createServerFn()
	.middleware( [ envTenantAppMiddleware ] )
	.validator( ( data: { tablePath: string; tableName: string; connectionInstance: string; } ) => data )
	.handler( async ( { data: {
		tablePath,
		tableName,
		connectionInstance
	}, context: {
		AppEnv,
		Connector_SystemPath
	} } ) => {

		// console.log( `tablePath`, tablePath );
		// console.log( `connectionInstance`, connectionInstance );
		// console.log( `tableName`, tableName );
		const result = await prisma( Connector_SystemPath ).connectionInstanceDatabaseTablePaths.findUnique( {
			where: {
				connection_instance_name: {
					connection: 'Database',
					instance: connectionInstance,
					name: tableName.slice( 1, -1 )
				}
			}
		} );
		if ( !result || !result.path ) throw new Error( 'Schema not found!' );
		const { path } = result;
		const tables = await prisma( AppEnv ).$queryRaw< {
			tableName: string;
		}[] >`
			SELECT
				table_name AS "tableName"

			FROM
				information_schema.tables

			WHERE
		 		table_schema = ${ path }
		 		AND table_type = 'BASE TABLE'
		 		AND table_name != '_prisma_migrations'
		 		AND ( table_name ILIKE '%' || ${ tableName } || '%' OR ${ tableName } = '' )
		`;
		return tables;

	} );

// Used in ViewDatabaseTables
export const getDatabaseTables = createServerFn()
	.middleware( [ envTenantAppMiddleware ] )
	.validator( ViewDatabaseTablesSearchSchema )
	.handler( async ( {
		data: {
			page,
			pageSize,
			sortBy: [ sortBy ],
			sortOrder: [ sortOrder ],
			filters
		}, context: {
			App_BasePath
		}
	} ) => {

		const skip = pageSize ? ( page - 1 ) * pageSize : 'ALL';
		const orderBy = sortBy ? ( sortOrder === 'DESC' ?
			Prisma.sql`ORDER BY ${ Prisma.raw( sortBy ) } DESC` :
			Prisma.sql`ORDER BY ${ Prisma.raw( sortBy ) } ASC` ) :
			'';
		const [ tables, [ { Count } ] ] = await prisma( App_BasePath ).$transaction( [
			prisma( App_BasePath ).$queryRaw< {
				Schema: string;
				Name: string;
				RowCount: number;
				TableSize: string;
				ColumnCount: number;
				CreatedOn: Date;
				UpdatedOn: Date;
			}[] >`
				SELECT
					c.relname AS "Name",
					n.nspname AS "Schema",
					n_live_tup::INT AS "RowCount",
					pg_size_pretty(pg_relation_size(relid)) AS "TableSize",
					( SELECT count(*)::INT FROM information_schema.columns WHERE table_schema=schemaname AND table_name=c.relname ) AS "ColumnCount",
					NOW() AS "CreatedOn",
					NOW() AS "UpdatedOn"

				FROM
					pg_class c
					JOIN pg_namespace n ON n.oid = c.relnamespace
					RIGHT JOIN information_schema.tables t ON c.relname = t.table_name AND t.table_schema = n.nspname
					JOIN pg_stat_user_tables s ON s.schemaname = n.nspname AND s.relname = c.relname

				WHERE
					( ${ filters.Schema } = '' OR c.relnamespace = ${ Number( filters.Schema ) } ) AND
					( ${ filters.TableName } = '' OR c.relname ILIKE '%' || ${ filters.TableName } || '%' )
					
				
				${ orderBy }

				LIMIT
					${ pageSize }

				OFFSET
					${ skip }
					
			`,
			prisma( App_BasePath ).$queryRaw< {
				Count: number;
			}[] >`
				SELECT
					COUNT(*)::INT AS "Count"

				FROM
					pg_class c
					JOIN pg_namespace n ON n.oid = c.relnamespace
					RIGHT JOIN information_schema.tables t ON c.relname = t.table_name AND t.table_schema = n.nspname
					JOIN pg_stat_user_tables s ON s.schemaname = n.nspname AND s.relname = c.relname

				WHERE
					( ${ filters.Schema } = '' OR c.relnamespace = ${ Number( filters.Schema ) } ) AND
					( ${ filters.TableName } = '' OR c.relname ILIKE '%' || ${ filters.TableName } || '%' )

			`
		] );
		const totalRecords = Number( Count );
		const totalPages = pageSize ? Math.ceil( totalRecords / pageSize ) : 1;

		return {
			items: tables,
			paging: {
				currentPage: page,
				totalPages,
				hasMore: page < totalPages,
				totalRecords
			}
		};

	} );

// Used in ViewDatabaseTables
export const getTableColumns = createServerFn()
	.middleware( [ envTenantAppMiddleware ] )
	.validator( ( data: { schema: string; table: string; } ) => data )
	.handler( async ( {
		data: {
			schema,
			table
		},
		context: {
			App_BasePath
		}
	} ) => prisma( App_BasePath ).$queryRaw< {
		ColumnName: string;
		DataType: string;
		IsNullable: boolean;
		IsPrimaryKey: boolean;
	}[] >`
		SELECT
			c.column_name AS "ColumnName",
			c.data_type AS "DataType",
			c.is_nullable = 'YES' AS "IsNullable",
			EXISTS (
				SELECT 1
				FROM information_schema.table_constraints tc
				JOIN information_schema.key_column_usage kcu
					ON tc.constraint_name = kcu.constraint_name
				AND tc.table_schema = kcu.table_schema
				WHERE tc.constraint_type = 'PRIMARY KEY'
				AND tc.table_schema = c.table_schema
				AND tc.table_name = c.table_name
				AND kcu.column_name = c.column_name
			) AS "IsPrimaryKey"
		FROM
			information_schema.columns c
		WHERE
			c.table_schema = ${ schema } AND
			c.table_name = ${ table }
		ORDER BY
			c.ordinal_position;
	` );

// Used in DatasourceDesigner and TableLookup
export const getTablePaths = createServerFn()
	.middleware( [ envTenantAppMiddleware ] )
	.validator( ( data: { tablePathFilter?: string; connectionInstance?: string; } ) => data )
	.handler( async ( {
		context: {
			App_BasePath,
			App_SystemPath,
			App_DataPath,
			Connector_SystemSchema
		},
		data: {
			connectionInstance,
			tablePathFilter
		}
	} ) => ( await prisma( App_BasePath ).$queryRaw< {
		Name: string;
		Path: string;
		Connection: string;
		Instance: string;
		Priority: number;
	}[] >`
		WITH "TablePaths" AS (
			SELECT
				'Base' AS "Name",
				${ App_BasePath } AS "Path",
				'Database' AS "Connection",
				'Application' AS "Instance",
				1 AS "Priority"

			UNION

			SELECT
				'Data' AS "Name",
				${ App_DataPath } AS "Path",
				'Database' AS "Connection",
				'Application' AS "Instance",
				1 AS "Priority"

			UNION

			SELECT
				'System' AS "Name",
				${ App_SystemPath } AS "Path",
				'Database' AS "Connection",
				'Application' AS "Instance",
				1 AS "Priority"

			UNION

			SELECT
				"Name",
				"Path",
				"Connection",
				"Instance",
				CASE
					WHEN "Name" IN ('Base', 'Control', 'Data', 'System') THEN 0
					ELSE -1
				END AS "Priority"
			FROM
				"${ Prisma.sql`${ Prisma.raw( Connector_SystemSchema ) }` }"."Connection_Instance_Database_TablePaths"
		)
		SELECT
			*
		FROM
			"TablePaths"
		WHERE
			"Connection" = 'Database' AND
			"Instance" = ${ connectionInstance } OR (
				${ connectionInstance } = '' AND (
					${ tablePathFilter } = '(' || TRIM("Name") || ')' OR
					"Path" ILIKE '%' || ${ tablePathFilter } || '%'
				)
			)
		ORDER BY
			"Priority" DESC, "Name"
	` ).map( ( tablePath ) => {

		const { Name, Path, Connection, Instance, Priority } = tablePath;
		const pathParts = Path.split( '.' );
		const serverName = pathParts.length > 1 ? pathParts[ 0 ] : '';
		const schemaName = pathParts.length > 1 ? Path.substring( Path.indexOf( '.' ) + 1 ) : Path;
		const parsedType = Name.replace( /^.*_/, '' ).toLowerCase();

		const pathType = {
			base: 'Base',
			data: 'Data',
			system: 'System',
		}[ parsedType ] ?? '';

		const matches =
			`(${ Name })` === tablePathFilter ||
			Name === tablePathFilter ||
			schemaName === tablePathFilter ||
			Path === tablePathFilter;

		return {
			Name,
			Type: pathType,
			Path,
			Connection,
			Instance,
			Priority,
			Server: serverName,
			Schema: schemaName,
			Matches: matches ? 'True' : 'False',
		};

	} ) );

export const getTableSchemas = createServerFn()
	.middleware( [ envTenantAppMiddleware ] )
	.validator( ( data: {
		connectionInstance?: string;
		tablePathFilter?: string;
	} ) => data )
	.handler( async ( {
		data,
		context: {
			App_BasePath,
			App_BaseSchema,
			App_DataSchema,
			App_SystemSchema
		}
	} ) => {

		const {
			connectionInstance
		} = data;
		const tablePaths = await getTablePaths( { data } );
		const schemas = ( await getPrisma( App_BasePath ).$queryRaw< {
			Name: string;
			Id: string;
			PrincipalId: string;
			CurrentAppPath?: string;
			FoundTablePath: string;
		}[] >`
			SELECT
				*
			FROM (
				SELECT
					nspname AS "Name",
					oid AS "Id",
					nspowner AS "PrincipalId",
					CASE nspname
						WHEN ${ App_BaseSchema } THEN 'Base'
						WHEN ${ App_DataSchema } THEN 'Data'
						WHEN ${ App_SystemSchema } THEN 'System'
						ELSE NULL
					END AS "CurrentAppPath",
					CASE
						WHEN nspname = ANY(${ tablePaths.map( ( { Path } ) => Path.includes( '.' ) ? Path.substring( Path.indexOf( '.' ) + 1 ) : Path ) }::text[]) THEN 'True'
						ELSE 'False'
					END AS "FoundTablePath"
				FROM
					pg_catalog.pg_namespace
			)
			WHERE (
				${ connectionInstance } NOT IN ( 'IDE', 'Application' ) OR
				"FoundTablePath" = 'True'
			)
			ORDER BY
				CASE WHEN "CurrentAppPath" IS NULL THEN 1 ELSE 0 END ASC,
				"CurrentAppPath" ASC,
				"Name" ASC
		` ).map( ( schema ) => ( {
			...schema,
			AppPath: tablePaths.find( ( { Schema } ) => Schema === schema.Name )?.Name
		} ) );
		return schemas;

	} );

// Used in ReadUpdateDatabaseRecords
export const getTableRecords = createServerFn()
	.middleware( [ envTenantAppMiddleware ] )
	.validator( ReadUpdateDatabaseRecordsSearchSchema )
	.handler( async ( {
		data: {
			filters,
			page,
			pageSize
		},
		context: {
			App_BasePath
		}
	} ) => {

		const skip = pageSize ? ( page - 1 ) * pageSize : 0;
		const [ records, [ { count } ] ] = await prisma( App_BasePath ).$transaction( [
			prisma( App_BasePath ).$queryRaw<
				any[]
			>`
				SELECT
					*

				FROM
					"${ Prisma.raw( String( filters.schema ) ) }"."${ Prisma.raw( String( filters.tableName ) ) }"

				LIMIT
					${ pageSize }

				OFFSET
					${ skip }
			`,
			prisma( App_BasePath ).$queryRaw< {
				count: bigint;
			}[] >`
				SELECT
					COUNT(*) AS "count"

				FROM
					"${ Prisma.raw( String( filters.schema ) ) }"."${ Prisma.raw( String( filters.tableName ) ) }"
			` ]
		);
		const totalRecords = Number( count );
		const totalPages = pageSize ? Math.ceil( totalRecords / pageSize ) : 1;
		return {
			items: records,
			paging: {
				currentPage: page,
				totalPages,
				hasMore: page < totalPages,
				totalRecords
			}
		};

	} );