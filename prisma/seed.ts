import '@/db';
import { promises as fs } from 'fs';
import { Prisma, type BusinessProcess } from '#/generated/prisma/client';

import connectionInstanceDatabaseTablePaths from '../data/Connector/connection_instance_database_table_paths.json';
import connectionInstances from '../data/Connector/connection_instances.json';

import mfcAccrualReaccruals from '../data/Data/bp10000103MfcAccrualsReaccurals.json';
import mfcReclassesByBu from '../data/Data/bp10000103MfcReclassificationsByBu.json';
import mfcReclassesWithinBu from '../data/Data/bp10000103MfcReclassificationsWithinBu.json';
import mfcRequesterData from '../data/Data/bp10000103MfcRequesterData.json';

import bpRequests from '../data/bpRequests.json';
import batchjobs from '../data/batch_jobs.json';
import batchjobSchedules from '../data/batch_job_schedules.json';
import configs from '../data/configurations.json';
import configVars from '../data/configuration_variables.json';
import configVarVals from '../data/configuration_variable_values.json';
import bConfigs from '../data/configurations_2.json';
import bConfigVars from '../data/configuration_variables_2.json';
import bConfigVarVals from '../data/configuration_variable_values_2.json';
import nameValues from '../data/nameValues.json';
import nameValueCollection from '../data/nameValueCollection.json';
import users from '../data/epUsers.json';
import entityTypeManagers from '../data/entityTypeManager.json';
import restResources from '../data/restResources.json';
import menus from '../data/menus.json';
import menuItems from '../data/menuItems.json';
import ncJobs from '../data/noCodeJobs.json';
import workflowRoles from '../data/Workflows/Workflow_Roles.json';
import workflowRequests from '../data/Workflows/workflowRequests.json';

import objectTypes from '../data/scmObjectTypes.json';
import applications from '../data/Applications.json';
import tenants from '../data/Tenants.json';

import bps from '../data/BusinessProcess.json';
import bpCategories from '../data/BusinessProcessCategories.json';
import mvcViews from '../data/MVC_Views.json';
import ncGrids from '../data/NoCode_Grids/noCodeGrids.json';
import ncGridCols from '../data/NoCode_Grids/noCodeGridColumns.json';
import ncGridFilters from '../data/NoCode_Grids/noCodeGridFilters.json'
import ncGridLinks from '../data/NoCode_Grids/noCodeGridLinks.json';
import ncGridTableJoins from '../data/NoCode_Grids/noCodeGridTableJoins.json';
import ncGridTableJoinCols from '../data/NoCode_Grids/noCodeGridTableJoinColumns.json';
import ncGridMediaObjectMappings from '../data/NoCode_Grids/noCodeGridMediaObjectMapping.json';
import pcos from '../data/processCanvasObjects.json';
import methods from '../data/methods.json';
import ncTasks from '../data/NoCode_Tasks.json';
import bpForms from '../data/BusinessProcess/bpForms.json';
import bpEmails from '../data/BusinessProcess/bpEmailTemplates.json';
import bpEntities from '../data/BusinessProcess/bpEntity.json';
import entities from '../data/BusinessProcess/entity.json';
import workflowStatuses from '../data/Workflows/workflowStatuses.json';

import lcProjs from '../data/scm_projects.json';
import lcProjObjs from '../data/scm_project_objects.json';
import lcProjPathHistory from '../data/scm_project_path_history.json';
import lcProjObjPathHistory from '../data/scm_project_object_path_history.json';
import ncProjs from '../data/ScmNoCodeProject.json';
import ncProjPathHistory from '../data/ScmNoCodeProjectPathHistory.json';
import ncProjObjs from '../data/ScmNoCodeProjectObject.json';
import ncProjObjPathHistory from '../data/ScmNoCodeProjectObjectPathHistory.json';
import ncProjTasks from '../data/ScmNoCodeProjectTask.json';

import crypto from 'node:crypto';
// import { clearTableName, transformOperator, transformTableName } from '#/utilities/misc';
// import { convertExpression } from '#/utilities/expression-builder/expression-builder.functions';
// import type { EnvTenantApp, SCM_Status } from '#/types/misc';
// import { tbl, where, paginate, containsAny, orderBy } from '#/utilities/paginate';
// import { parseJsonList, SORTABLE_COLUMNS, type RawAccessLevelRow } from '#/server/Auth/functions';
// import type { AccessLevelRow } from '#/server/Auth/types';

const prismaIDE = getPrisma?.( 'EP_Platform_IDE.Sandbox_Adrian_System' );
const prismaBaseSystemIDE = getPrisma?.( 'EP_Platform_IDE.System_IDE_Base' );
const prismaSystemSystemIDE = getPrisma?.( 'EP_Platform_IDE.System_IDE_System' );
const prismaBaseIDE = getPrisma?.( 'EP_Platform_IDE.Sandbox_Adrian_Base' );
const prismaSystemEnv = ( env: string ) => getPrisma?.( `EP_Platform_${ env }.Sandbox_Adrian_System` );
const prismaBaseEnv = ( env: string ) => getPrisma?.( `EP_Platform_${ env }.Sandbox_Adrian_Base` );
const prismaDataEnv = ( env: string ) => getPrisma?.( `EP_Platform_${ env }.Sandbox_Adrian_Data` );
const prismaSecurityBaseEnv = ( env: string ) =>
	getPrisma?.( `EP_Platform_${ env }.Sandbox_Security_Base` );
const prismaConnectorSystemEnv = ( env: string ) =>
	getPrisma?.( `EP_Platform_${ env }.Sandbox_Connector_System` );
const prismaSystem = prismaSystemEnv( 'DV' );
const prismaBase = prismaBaseEnv( 'DV' );
const prismaSecurityBase = prismaSecurityBaseEnv( 'DV' );
const prismaData = prismaDataEnv( 'DV' );
const prismaConnectorSystem = prismaConnectorSystemEnv( 'DV' );

export async function seedIDE() {

	const { count: projs } = await prismaIDE.scmNoCodeProjects.createMany( { data: ncProjs } );
	console.log( `${ projs } NC projects created!` );
	const { count: projPathHist } = await prismaIDE.scmNoCodeProjectPathHistory.createMany( {
		data: ncProjPathHistory
	} );
	console.log( `${ projPathHist } NC project path histories created!` );
	const { count: projobjs } = await prismaIDE.scmNoCodeProjectObjects.createMany( {
		data: ncProjObjs
	} );
	console.log( `${ projobjs } NC project objects created!` );
	const { count: projObjPathHistories } =
		await prismaIDE.scmNoCodeProjectObjectPathHistory.createMany( { data: ncProjObjPathHistory } );
	console.log( `${ projObjPathHistories } NC project object path histories created!` );
	const { count: projTasks } = await prismaIDE.scmNoCodeProjectTasks.createMany( {
		data: ncProjTasks
	} );
	console.log( `${ projTasks } NC project tasks created!` );
	const { count: projCount } = await prismaIDE.scmProjects.createMany( { data: lcProjs } );
	console.log( `${ projCount } lc projects created!` );
	const { count: projObjCount } = await prismaIDE.scmProjectObjects.createMany( {
		data: lcProjObjs
	} );
	console.log( `${ projObjCount } lc project objects created!` );
	const { count: projPathHistory } = await prismaIDE.scmProjectPathHistory.createMany( {
		data: lcProjPathHistory
	} );
	console.log( `${ projPathHistory } lc project path histories created!` );
	const { count: projObjPathHistoryCount } = await prismaIDE.scmProjectObjectPathHistory.createMany(
		{ data: lcProjObjPathHistory }
	);
	console.log( `${ projObjPathHistoryCount } lc project object path histories created!` );
	const { count: configCount } = await prismaBaseSystemIDE.configurations.createMany( {
		data: configs
	} );
	console.log( `${ configCount } configs created!` );
	const { count: configVarCount } = await prismaBaseSystemIDE.configuration_Variables.createMany( {
		data: configVars
	} );
	console.log( `${ configVarCount } config vars created!` );
	const { count: configVarValueCount } =
		await prismaBaseSystemIDE.configuration_Variable_Values.createMany( { data: configVarVals } );
	console.log( `${ configVarValueCount } config var vals created!` );
	const { count: entityTypeManagerCount } = await prismaBaseSystemIDE.entityTypeManager.createMany( {
		data: entityTypeManagers
	} );
	console.log( `${ entityTypeManagerCount } entity type managers created!` );
	const { count: tasks } = await prismaIDE.noCodeTasks.createMany( { data: ncTasks } );
	console.log( `${ tasks } tasks created!` );
	const { count: applicationCount } = await prismaBaseSystemIDE.application.createMany( {
		data: applications
	} );
	console.log( `${ applicationCount } applications created!` );
	const { count: tenantCount } = await prismaBaseSystemIDE.tenant.createMany( {
		data: tenants
	} );
	console.log( `${ tenantCount } tenants created!` );

}

export async function seedSystem() {

	const { count: gridCount } = await prismaSystem.noCodeGrids.createMany( { data: ncGrids } );
	console.log( `${ gridCount } NC grids created!` );
	const { count: gridColCount } = await prismaSystem.noCodeGridColumns.createMany( {
		data: ncGridCols
	} );
	console.log( `${ gridColCount } NC grid cols created!` );
	const { count: gridFilterCount } = await prismaSystem.noCodeGridFilters.createMany( {
		data: ncGridFilters
	} );
	console.log( `${ gridFilterCount } NC grid filters created!` );
	const { count: gridLinkCount } = await prismaSystem.noCodeGridLinks.createMany( {
		data: ncGridLinks
	} );
	console.log( `${ gridLinkCount } NC grid links created!` );
	const { count: gridTableJoinCount } = await prismaSystem.noCodeGridTableJoins.createMany( {
		data: ncGridTableJoins
	} );
	console.log( `${ gridTableJoinCount } NC grid table joins created!` );
	const { count: gridTableJoinColCount } = await prismaSystem.noCodeGridTableJoinColumns.createMany( {
		data: ncGridTableJoinCols
	} );
	console.log( `${ gridTableJoinColCount } NC grid table join cols created!` );
	const { count: gridMediaObjMappingCount } =
		await prismaSystem.noCodeGridMediaObjectMapping.createMany( { data: ncGridMediaObjectMappings } );
	console.log( `${ gridMediaObjMappingCount } NC grid media object mappings created!` );
	const { count: bpCategoryCount } = await prismaSystem.businessProcessCategories.createMany( {
		data: bpCategories
	} );
	console.log( `${ bpCategoryCount } bp categories created!` );
	const { count: bpCount } = await prismaSystem.businessProcess.createMany( { data: bps } );
	console.log( `${ bpCount } bps created!` );
	const { count: mvcViewCount } = await prismaSystem.mvcViews.createMany( { data: mvcViews } );
	console.log( `${ mvcViewCount } mvc views created!` );
	// @ts-ignore
	const { count: processCanvasObjectCount } = await prismaSystem.processCanvasObjects.createMany( { data: pcos } );
	console.log( `${ processCanvasObjectCount } pcos created!` );
	const { count: methodCount } = await prismaSystem.methods.createMany( { data: methods } );
	console.log( `${ methodCount } methods created!` );
	const { count: bpFormCount } = await prismaSystem.bpForms.createMany( { data: bpForms } );
	console.log( `${ bpFormCount } bp forms created!` );
	const { count: bpEmailTemplateCount } = await prismaSystem.bpEmailTemplates.createMany( { data: bpEmails } );
	console.log( `${ bpEmailTemplateCount } bp email templates created!` );
	const { count: bpEntityCount } = await prismaSystem.bpEntity.createMany( { data: bpEntities } );
	console.log( `${ bpEntityCount } bp entities created!` );
	const { count: entityCount } = await prismaSystem.entity.createMany( { data: entities } );
	console.log( `${ entityCount } entities created!` );
	const { count: workflowStatusCount } = await prismaSystem.workflowStatuses.createMany( { data: workflowStatuses } );
	console.log( `${ workflowStatusCount } workflow statuses created!` );

}

export async function seedBase() {

	const { count: bpRequestCount } = await prismaBase.bP_Requests.createMany( { data: bpRequests } );
	console.log( `${ bpRequestCount } bp requests created!` );
	const { count: batchjobCount } = await prismaBase.batchJobs.createMany( { data: batchjobs } );
	console.log( `${ batchjobCount } batchjobs created!` );
	const { count: batchjobScheduleCount } = await prismaBase.batchJob_Schedules.createMany( {
		data: batchjobSchedules
	} );
	console.log( `${ batchjobScheduleCount } batchjob schedules created!` );
	const { count: configCount } = await prismaBase.configurations.createMany( { data: bConfigs } );
	console.log( `${ configCount } app configs created!` );
	const { count: configVarCount } = await prismaBase.configuration_Variables.createMany( {
		data: bConfigVars
	} );
	console.log( `${ configVarCount } app config vars created!` );
	const { count: configVarValCount } = await prismaBase.configuration_Variable_Values.createMany( {
		data: bConfigVarVals
	} );
	console.log( `${ configVarValCount } app config var vals created!` );
	const { count: nvCount } = await prismaBase.nameValues.createMany( { data: nameValues } );
	console.log( `${ nvCount } name values created!` );
	const { count: nvcCount } = await prismaBase.nameValueCollection.createMany( {
		data: nameValueCollection
	} );
	console.log( `${ nvcCount } name value collections created!` );
	const { count: restResourceCount } = await prismaBase.rEST_Resources.createMany( {
		data: restResources
	} );
	console.log( `${ restResourceCount } rest resources created!` );
	const { count: menuCount } = await prismaBase.menus.createMany( { data: menus } );
	console.log( `${ menuCount } menus created!` );
	const { count: menuItemCount } = await prismaBase.menuItems.createMany( { data: menuItems } );
	console.log( `${ menuItemCount } menu items created!` );
	const { count: workflowRoleCount } = await prismaBase.workflow_Roles.createMany( { data: workflowRoles } );
	console.log( `${ workflowRoleCount } workflow roles created!` );
	const { count: workflowRequestCount } = await prismaBase.workflow_Requests.createMany( { data: workflowRequests } );
	console.log( `${ workflowRequestCount } workflow requests created!` );

}

export async function seedSecurityBase() {

	const { count: userCount } = await prismaSecurityBase.ePUsers.createMany( { data: users } );
	console.log( `${ userCount } users created!` );

}

export async function seedIDEBase() {

	const { count: ncJobCount } = await prismaBaseIDE.noCode_Jobs.createMany( { data: ncJobs } );
	console.log( `${ ncJobCount } nocode jobs created!` );

}

export async function seedIDESystem() {

	const { count: objectTypeCount } = await prismaSystemSystemIDE.scmObjectType.createMany( {
		data: objectTypes
	} );
	console.log( `${ objectTypeCount } object types created!` );

}

export async function seedAppData() {

	const { count: mfcARCount } = await prismaData.bp10000103MfcAccrualsReaccural.createMany( {
		data: mfcAccrualReaccruals
	} );
	console.log( `${ mfcARCount } mfc accrual/reaccruals created!` );
	const { count: mfcReclassesByCount } = await prismaData.bp10000103MfcReclassificationsByBu.createMany( {
		data: mfcReclassesByBu
	} );
	console.log( `${ mfcReclassesByCount } mfc reclasses by bu created!` );
	const { count: mfcReclassesWithinCount } = await prismaData.bp10000103MfcReclassificationsWithinBu.createMany( {
		data: mfcReclassesWithinBu
	} );
	console.log( `${ mfcReclassesWithinCount } mfc reclasses within bu created!` );
	const { count: mfcRequesterDataCount } = await prismaData.bp10000103MfcRequesterData.createMany( {
		data: mfcRequesterData
	} );
	console.log( `${ mfcRequesterDataCount } mfc requester datas created!` );

}

export async function seedConnectorSystem() {

	const { count: databaseTablePathCount } = await prismaConnectorSystem.connectionInstanceDatabaseTablePaths.createMany( {
		data: connectionInstanceDatabaseTablePaths
	} );
	console.log( `${ databaseTablePathCount } database tablepaths created!` );
	const { count: connectionInstanceCount } = await prismaConnectorSystem.connectionInstances.createMany( {
		data: connectionInstances
	} );
	console.log( `${ connectionInstanceCount } connection instances created!` );

}

export async function seedApp() {

	await seedIDE();
	await seedSystem();
	await seedBase();
	await seedSecurityBase();
	await seedIDEBase();
	await seedIDESystem();
	await seedAppData();
	await seedConnectorSystem();

}

export function hashPassword( password: string ) {

	const iterations = 100_000;
	const salt = crypto.randomBytes( 24 );
	const keyLength = 20;

	const hash = crypto.pbkdf2Sync( password, salt, iterations, keyLength, 'sha1' );

	return [ 'sha1', iterations, 20, salt.toString( 'base64' ), hash.toString( 'base64' ) ].join( ':' );

}

export function verifyPassword( password: string, storedHash: string ): boolean {

	const [ algorithm, iterationsString, _saltLength, saltString, expectedHashString ] =
		storedHash.split( ':' );

	if ( algorithm !== 'sha1' ) return false;

	const iterations = Number( iterationsString );
	const salt = Buffer.from( saltString, 'base64' );
	const expectedHash = Buffer.from( expectedHashString, 'base64' );

	const actualHash = crypto.pbkdf2Sync( password, salt, iterations, expectedHash.length, 'sha1' );

	return (
		actualHash.length === expectedHash.length && crypto.timingSafeEqual( actualHash, expectedHash )
	);

}

export const getOrderBy = ( sortOrder: 'ASC' | 'DESC' = 'ASC', sortBy?: string ) => {
	return sortBy ? ( sortOrder === 'ASC' ?
		Prisma.sql`ORDER BY ${ Prisma.raw( sortBy ) } DESC, relname ASC` :
		Prisma.sql`ORDER BY ${ Prisma.raw( sortBy ) } ASC, relname ASC` ) :
		Prisma.sql``;
};

export async function saveJsonToFile( filePath: string, jsonObject: any ): Promise< void > {

	try {

		// Convert object to string. The '2' adds pretty-printing spacing.
		const jsonString = JSON.stringify( jsonObject, null, '\t' ); 

		await fs.writeFile( filePath, jsonString, 'utf8' );
		console.log( 'File successfully saved!' );

	} catch ( error ) {

		console.error( 'Error writing file:', error );

	}

};

declare global {
    interface BigInt {
        toJSON(): number;
    }
}

BigInt.prototype.toJSON = function () { return Number( this ) }

export const getSchemas = ( { env, tenant, app }: Record< string, string > ) => ( {
	AppEnv: `EP_Platform_${ env }`,
	IDEEnv: `EP_Platform_IDE`,
	App_BasePath: `EP_Platform_${ env }.${ tenant }_${ app }_Base`,
	App_DataPath: `EP_Platform_${ env }.${ tenant }_${ app }_Data`,
	App_SystemPath: `EP_Platform_${ env }.${ tenant }_${ app }_System`,
	App_BaseSchema: `${ tenant }_${ app }_Base`,
	App_DataSchema: `${ tenant }_${ app }_Data`,
	App_SystemSchema: `${ tenant }_${ app }_System`,
	System_IDE_BaseSchema: `System_IDE_Base`,
	System_IDE_SystemSchema: `System_IDE_System`,
	Security_BaseSchema: `${ tenant }_Security_Base`,
	Connector_SystemSchema: `${ tenant }_Connector_System`,
	Security_BasePath: `EP_Platform_${ env }.${ tenant }_Security_Base`,
	Connector_SystemPath: `EP_Platform_${ env }.${ tenant }_Connector_System`,
	IDE_App_SystemPath: `EP_Platform_IDE.${ tenant }_${ app }_System`,
	IDE_App_BasePath: `EP_Platform_IDE.${ tenant }_${ app }_Base`
} );

const envTenantApp: EnvTenantApp = {
	tenant:'Sandbox',
	app: 'Adrian',
	env: 'DV'
};

const ConnectionInstanceToPath: Record< string, string > = {
	'Application': `EP_Platform_${ envTenantApp.env }`
};

export async function runInquire() {

	const envTenantApp: EnvTenantApp = {
		tenant:'Sandbox',
		app: 'Adrian',
		env: 'DV'
	};
	const {
		App_SystemPath
	} = getSchemas( envTenantApp );
	const { sortBy: _sA, sortOrder: _sB } = {
		sortBy: 'Name',
		sortOrder: 'ASC'
	};
	
	const pageSize = 20, page = 1;
	const filters: Record< string, any > = {
		gridId: 'WBDS-10000102'
	};
	const skip = pageSize ? ( page - 1 ) * pageSize : 0;

	const count = 0;
	const totalRecords = Number( count );
	const totalPages = pageSize ? Math.ceil( totalRecords / pageSize ) : 1;
	const results = {
		paging: {
			currentPage: page,
			totalPages,
			hasMore: page < totalPages,
			totalRecords
		},
		items: []
	};

	const { gridId } = filters;
	const [ ncGrid, ncGridFilters, ncGridColumns, ncGridTableJoins, ncGridTableJoinColumns ] = await getPrisma( App_SystemPath ).$transaction( [
		getPrisma( App_SystemPath ).noCodeGrids.findUnique( {
			where: { gridId }
		} ),
		getPrisma( App_SystemPath ).noCodeGridFilters.findMany( {
			where: { gridId, active: { equals: 'true' } },
			orderBy: { idx: 'asc' }
		} ),
		getPrisma( App_SystemPath ).noCodeGridColumns.findMany( {
			where: { gridId, active: { equals: 'true' }, pageVisibility: { equals: 'show' } },
			orderBy: { idx: 'asc' }
		} ),
		getPrisma( App_SystemPath ).noCodeGridTableJoins.findMany( {
			where: { gridId, active: { equals: 'true' } },
			orderBy: { priority: 'asc' }
		} ),
		getPrisma( App_SystemPath ).noCodeGridTableJoinColumns.findMany( {
			where: { gridId, active: { equals: 'true' } },
			orderBy: { idx: 'asc' }
		} )
	] );
	const gridMainTable = clearTableName( ncGrid?.tableName ?? '' );
	let query = `SELECT * FROM (\nSELECT${ ncGrid?.isDistinct?.toLowerCase() === 'true' ? ' DISTINCT' : '' }\n`;
	for ( let i = 0; i < ncGridColumns.length; i++ ) {

		const { tableName, columnName, expression } = ncGridColumns[ i ];
		const columnSelect = tableName === '#expression' ?
			`${ ( convertExpression( { expression: expression ?? '', format: 'mssql' } ) ).output }` :
			( tableName === '#text' ? `'${ columnName }'` : `[${ tableName }].[${ columnName }]` );
		const columnAlias = ( tableName === '#expression' || tableName === '#text' ) ?
			`[${ columnName }]` : `[${ tableName }_${ columnName }]`;
		query += `${ columnSelect } AS ${ columnAlias }${ i < ncGridColumns.length - 1 ? ',' : '' }\n`;
		// query += tableName === '#expression' ? `${ ( await convertExpressionFn( { data: { expression, format: 'mssql' } } ) ).output } AS [${ columnName }]${ i < ncGridColumns.length - 1 ? ',' : '' }\n` : tableName === '#text' ? `'${ columnName }' AS [${ columnName }]${ i < ncGridColumns.length - 1 ? ',' : '' }\n` : `[${ tableName }].[${ columnName }] AS [${ tableName }_${ columnName }]${ i < ncGridColumns.length - 1 ? ',' : '' }\n`;

	}
	query += `FROM\n${ transformTableName( ncGrid?.tableName ?? '', envTenantApp ) }] [tbl1]\n`;
	for ( const { tableName, type, tableJoinId, alias } of ncGridTableJoins ) {

		query += `${ type } JOIN\n${ transformTableName( tableName ?? '', envTenantApp ) }] [${ alias }]\nON\n`;
		const tblJoinCols = ncGridTableJoinColumns.filter( ( { tableJoinId: tJId, active } ) => tJId === tableJoinId && active?.toLowerCase() === 'true' );
		for ( let i = 0; i < tblJoinCols.length; i++ ) {

			const { fromColumn, toColumn, fromTable, toTable, operator, andOr } = tblJoinCols[ i ];
			const foundFromTable = ncGridTableJoins.find( ( { tableJoinId } ) => tableJoinId === fromTable )?.alias;
			const foundToTable = ncGridTableJoins.find( ( { tableJoinId } ) => tableJoinId === toTable )?.alias;
			query += `${ i > 0 ? `${ andOr }\n` : '' }(${ foundFromTable ? `[${ foundFromTable }].` : `[tbl1].` }[${ fromColumn }]) ${ operator } (${ foundToTable ? `[${ foundToTable }].` : '[tbl1].' }[${ toColumn }])\n`;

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
		query += `[${ tableName === gridMainTable ? 'tbl1' : tableName }].[${ columnName }] ${ op } ${ ( operator === 'Contains' || operator === 'EndsWith' ) ? `'%' || ` : '' }${ dataType?.toLowerCase() === 'string' ? `'` : '' }${ filterValue }${ dataType?.toLowerCase() === 'string' ? `'` : '' }${ ( operator === 'Contains' || operator === 'StartsWith' ) ? `|| '%'` : '' }\n${ i < hiddenFilters.length - 1 ? andOr?.toUpperCase() : '' }\n`;

	}
	query += `\n) tbl\n`;
	const sortColumn = ncGridColumns.find( ( { columnId } ) => ncGrid?.defaultSortColumn === columnId );
	query += ( sortColumn && ncGrid?.defaultSortOrder ) ? `ORDER BY ${ sortColumn.tableName }_${ sortColumn.columnName } ${ ncGrid.defaultSortOrder }` : '';
	console.log( `query`, query );

	// console.log( `results`, results );

}

export async function Inquire() {

	const envTenantApp: EnvTenantApp = {
		tenant:'Sandbox',
		app: 'Adrian',
		env: 'DV'
	};
	const {
		AppEnv,
		App_SystemSchema,
		IDEEnv
	} = getSchemas( envTenantApp );

	const bpTable  = tbl( AppEnv, App_SystemSchema, 'BusinessProcess' );
	const catTable = tbl( AppEnv, App_SystemSchema, 'BusinessProcessCategories' );
	const scmTable = tbl( IDEEnv, App_SystemSchema, 'SCM_Status' );

	const pageSize = 20, page = 1;
	const filters: Record< string, any > = {
		gridId: 'WBDS-10000102'
	};
	const {
		sortBy,
		sortOrder
	} = {
		sortBy: 'ProcessName',
		sortOrder: 'ASC'
	};

	return paginate< SCM_Status & Partial< BusinessProcess > & { category: string | null } >(
		getPrisma( AppEnv ),
		{
			select: Prisma.sql`
				bp.ProcessName AS processName,
				bp.ProcessId AS processId,
				bp.ProcessDescription AS processDescription,
				bp.EntityAction AS data,
				bpc.Name AS category,
				scm.CheckoutBy AS checkoutBy,
				scm.CurrentPath AS currentPath,
				scm.ProjectId AS projectId,
				scm.Name AS projectName`,
			from: Prisma.sql`
				${ bpTable } bp
				LEFT JOIN ${ catTable } bpc ON bpc.CategoryCodeId = bp.Category
				LEFT JOIN ${ scmTable } scm ON bp.ProcessId = scm.ObjectId`,
			where: where(
				containsAny( [ Prisma.sql`bp.ProcessName`, Prisma.sql`bp.ProcessDescription` ], filters.filter ),
				filters.category && Prisma.sql`
					bp.Category = ${ filters.category }
					OR ${ containsAny( [ Prisma.sql`bpc.Name`, Prisma.sql`bpc.Description` ], filters.category ) }`
			),
			orderBy: orderBy( sortBy, sortOrder, {
				processName: 'bp.ProcessName',
				processId: 'bp.ProcessId',
				category: 'bpc.Name',
				projectName: 'scm.Name'
			}, 'bp.ProcessName' ),
			page,
			pageSize
		}
	);

}

export async function Inquire2() {

	const envTenantApp: EnvTenantApp = {
		tenant:'Sandbox',
		app: 'Adrian',
		env: 'DV'
	};
	const {
		AppEnv,
		IDEEnv,
		App_SystemSchema,
		App_BaseSchema,
		Security_BaseSchema
	} = getSchemas( envTenantApp );

	const sortBy = 'Name',
		sortOrder = 'ASC';

	const {
		roleType,
		levelType,
		excludeRelated,
		appArchitecture,
		exclusions,
		levelName,
		searchText,
		familyRoleType,
		subType,
		isDefault
	} = {
		roleType: 'RunTime',
		levelType: 'Authorization',
		excludeRelated: '',
		appArchitecture: 'MVC',
		exclusions: [],
		levelName: '',
		searchText: '',
		familyRoleType: '',
		subType: '',
		isDefault: ''
	};

	// ---------------------------------------------------------------------
	// 1) Design-time (IDE) data -> a single JSON document
	//    FOR JSON PATH replaces jsonb_agg / to_jsonb / jsonb_build_object.
	//    JSON_QUERY(...) keeps each nested array as JSON instead of an escaped string
	//    (COALESCE alone would turn it into a string and escape it).
	// ---------------------------------------------------------------------
	const [ ideResult ] = await getPrisma( IDEEnv ).$queryRaw<
		{ DTAccessLevels: string | null }[]
	>`
		WITH
			[IDEAuthorizations] AS (
				SELECT [AuthorizationType], [Description], 'DesignTimeClassic' AS [RoleType]
				FROM [System_IDE_Base].[Security_Authorizations]

				UNION

				SELECT [AuthorizationType], [Description], 'DesignTimeMVC' AS [RoleType]
				FROM [System_IDENoCode_Base].[Security_Authorizations]
			),
			[IDERoles] AS (
				SELECT [Role], [UserAuthorizationType], [Description], [IsDefault], 'DesignTimeClassic' AS [RoleType]
				FROM [System_IDE_Base].[Security_Roles]

				UNION

				SELECT [Role], [UserAuthorizationType], [Description], [IsDefault], 'DesignTimeMVC' AS [RoleType]
				FROM [System_IDENoCode_Base].[Security_Roles]
			),
			[IDEObjectListName] AS (
				SELECT [ObjectList], [Description], [Type], 'DesignTimeClassic' AS [RoleType]
				FROM [System_IDE_Base].[Security_ObjectListName]

				UNION

				SELECT [ObjectList], [Description], [Type], 'DesignTimeMVC' AS [RoleType]
				FROM [System_IDENoCode_Base].[Security_ObjectListName]
			),
			[IDEAuthorizationRoles] AS (
				SELECT [AuthorizationType], [Role], [RoleType] AS [ChildRoleType], 'DesignTimeClassic' AS [RoleType]
				FROM [System_IDE_Base].[Security_Authorization_Roles]

				UNION

				SELECT [AuthorizationType], [Role], [RoleType] AS [ChildRoleType], 'DesignTimeMVC' AS [RoleType]
				FROM [System_IDENoCode_Base].[Security_Authorization_Roles]
			),
			[IDERoleObjectList] AS (
				SELECT [Role], [ObjectList], 'DesignTimeClassic' AS [RoleType]
				FROM [System_IDE_Base].[Security_Role_ObjectList]

				UNION

				SELECT [Role], [ObjectList], 'DesignTimeMVC' AS [RoleType]
				FROM [System_IDENoCode_Base].[Security_Role_ObjectList]
			),
			[IDEObjectList] AS (
				SELECT [ObjectList], [ObjectId], 'DesignTimeClassic' AS [RoleType]
				FROM [System_IDE_Base].[Security_ObjectList]

				UNION

				SELECT [ObjectList], [ObjectId], 'DesignTimeMVC' AS [RoleType]
				FROM [System_IDENoCode_Base].[Security_ObjectList]
			),
			[IDEObjectTypes] AS (
				SELECT [ObjectType], [Description]
				FROM [System_IDE_System].[SCM_ObjectTypes]
			),
			[IDEObjectListTypes] AS (
				SELECT
					[Name],
					[NameValue],
					[idx],
					[NameValueDescription],
					[NameValueDescription2],
					[Comments]
				FROM [System_IDE_Base].[NameValueCollection]
				WHERE [Name] = 'ObjectListType'
			)

		SELECT (
			SELECT (
				SELECT
					JSON_QUERY( COALESCE( ( SELECT a.* FROM [IDEAuthorizations] a FOR JSON PATH, INCLUDE_NULL_VALUES ), '[]' ) ) AS [IDEAuthorizations],
					JSON_QUERY( COALESCE( ( SELECT r.* FROM [IDERoles] r FOR JSON PATH, INCLUDE_NULL_VALUES ), '[]' ) ) AS [IDERoles],
					JSON_QUERY( COALESCE( ( SELECT oln.* FROM [IDEObjectListName] oln FOR JSON PATH, INCLUDE_NULL_VALUES ), '[]' ) ) AS [IDEObjectListName],
					JSON_QUERY( COALESCE( ( SELECT ar.* FROM [IDEAuthorizationRoles] ar FOR JSON PATH, INCLUDE_NULL_VALUES ), '[]' ) ) AS [IDEAuthorizationRoles],
					JSON_QUERY( COALESCE( ( SELECT rol.* FROM [IDERoleObjectList] rol FOR JSON PATH, INCLUDE_NULL_VALUES ), '[]' ) ) AS [IDERoleObjectList],
					JSON_QUERY( COALESCE( ( SELECT ol.* FROM [IDEObjectList] ol FOR JSON PATH, INCLUDE_NULL_VALUES ), '[]' ) ) AS [IDEObjectList],
					JSON_QUERY( COALESCE( ( SELECT ot.* FROM [IDEObjectTypes] ot FOR JSON PATH, INCLUDE_NULL_VALUES ), '[]' ) ) AS [IDEObjectTypes],
					JSON_QUERY( COALESCE( ( SELECT olt.* FROM [IDEObjectListTypes] olt FOR JSON PATH, INCLUDE_NULL_VALUES ), '[]' ) ) AS [IDEObjectListTypes]
				FOR JSON PATH, WITHOUT_ARRAY_WRAPPER, INCLUDE_NULL_VALUES
			) AS [DTAccessLevel]
			FOR JSON PATH, WITHOUT_ARRAY_WRAPPER
		) AS [DTAccessLevels];
	`;

	const dtJson = ideResult?.DTAccessLevels ?? '{}';

	const joinUserAuth = levelType === 'User' ? 'LEFT' : 'RIGHT',
		joinUserAuthRole = levelType === 'Authorization' ? 'LEFT' : joinUserAuth,
		joinRoleObjList = levelType === 'Role' ? 'LEFT' : joinUserAuthRole;

	// T-SQL has no TRUE/FALSE keywords, so turn the flag into a BIT.
	const excludeRelatedFlag = (
		( excludeRelated as unknown ) === true
		|| String( excludeRelated ).toUpperCase() === 'TRUE'
	) ? 1 : 0;

	// sortBy / sortOrder are injected as raw SQL below, so only allow known values.
	const safeSortBy = SORTABLE_COLUMNS.find( ( column ) => column === sortBy ) ?? 'Name';
	const safeSortOrder = String( sortOrder ).toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

	// ---------------------------------------------------------------------
	// 2) Runtime data + merge with the design-time JSON
	//
	//    Postgres "MATERIALIZED" CTEs have no T-SQL equivalent (CTEs are always
	//    inlined), so everything that is reused is staged in #temp tables instead.
	//    Local temp tables are dropped automatically when the batch ends; the
	//    DROP ... IF EXISTS lines are just a guard for pooled connections.
	// ---------------------------------------------------------------------
	const [ rawRow ] = await getPrisma( AppEnv ).$queryRaw< RawAccessLevelRow[] >`
		SET NOCOUNT ON;

		DROP TABLE IF EXISTS #IDEObjectListName;
		DROP TABLE IF EXISTS #UserAccessLevel;
		DROP TABLE IF EXISTS #AccessLevelHierarchy;
		DROP TABLE IF EXISTS #FilteredLevels;
		DROP TABLE IF EXISTS #Hier;

		DECLARE @DtJson NVARCHAR(MAX) = ${ dtJson };
		DECLARE @ExclusionsJson NVARCHAR(MAX) = ${ JSON.stringify( exclusions ?? [] ) };
		DECLARE @AppArchitecture NVARCHAR(50) = ${ appArchitecture };
		DECLARE @LevelType NVARCHAR(50) = ${ levelType };
		DECLARE @ExcludeRelated BIT = ${ excludeRelatedFlag };
		DECLARE @FamilyRoleType NVARCHAR(50) = ${ familyRoleType };
		DECLARE @SearchText NVARCHAR(4000) = ${ searchText };
		DECLARE @RoleType NVARCHAR(50) = ${ roleType };
		DECLARE @LevelName NVARCHAR(4000) = ${ levelName };
		DECLARE @SubType NVARCHAR(100) = ${ subType };
		DECLARE @IsDefault NVARCHAR(50) = ${ isDefault };

		-- Used by both the UserAccessLevel and the hierarchy steps.
		SELECT
			x.[ObjectList],
			x.[Description],
			x.[Type],
			x.[RoleType]
		INTO #IDEObjectListName
		FROM OPENJSON( @DtJson, '$.DTAccessLevel.IDEObjectListName' ) WITH (
			[ObjectList] NVARCHAR(4000) '$.ObjectList',
			[Description] NVARCHAR(MAX) '$.Description',
			[Type] NVARCHAR(4000) '$.Type',
			[RoleType] NVARCHAR(4000) '$.RoleType'
		) AS x

		UNION

		SELECT
			CAST( [ObjectList] AS NVARCHAR(4000) ),
			CAST( [Description] AS NVARCHAR(MAX) ),
			CAST( [Type] AS NVARCHAR(4000) ),
			CAST( 'RunTime' AS NVARCHAR(4000) )
		FROM [${ Prisma.raw( App_BaseSchema ) }].[Security_ObjectListName];

		-- -----------------------------------------------------------------
		-- Every user / authorization / role / object list / object
		-- -----------------------------------------------------------------
		WITH
		[IDEAuthorizations] AS (
			SELECT
				x.[AuthorizationType],
				x.[Description],
				x.[IsDefault],
				x.[RoleType]
			FROM OPENJSON( @DtJson, '$.DTAccessLevel.IDEAuthorizations' ) WITH (
				[AuthorizationType] NVARCHAR(4000) '$.AuthorizationType',
				[Description] NVARCHAR(MAX) '$.Description',
				[IsDefault] NVARCHAR(4000) '$.IsDefault',
				[RoleType] NVARCHAR(4000) '$.RoleType'
			) AS x

			UNION

			SELECT
				CAST( [AuthorizationType] AS NVARCHAR(4000) ),
				CAST( [Description] AS NVARCHAR(MAX) ),
				CAST( [IsDefault] AS NVARCHAR(4000) ),
				CAST( 'RunTime' AS NVARCHAR(4000) )
			FROM [${ Prisma.raw( App_BaseSchema ) }].[Security_Authorizations]
		),

		[IDERoles] AS (
			SELECT
				x.[Role],
				x.[Description],
				x.[RoleType]
			FROM OPENJSON( @DtJson, '$.DTAccessLevel.IDERoles' ) WITH (
				[Role] NVARCHAR(4000) '$.Role',
				[Description] NVARCHAR(MAX) '$.Description',
				[RoleType] NVARCHAR(4000) '$.RoleType'
			) AS x

			UNION

			SELECT
				CAST( [Role] AS NVARCHAR(4000) ),
				CAST( [Description] AS NVARCHAR(MAX) ),
				CAST( 'RunTime' AS NVARCHAR(4000) )
			FROM [${ Prisma.raw( App_BaseSchema ) }].[Security_Roles]
		),

		[IDEObjectTypes] AS (
			SELECT
				x.[ObjectType],
				x.[Description]
			FROM OPENJSON( @DtJson, '$.DTAccessLevel.IDEObjectTypes' ) WITH (
				[ObjectType] NVARCHAR(4000) '$.ObjectType',
				[Description] NVARCHAR(MAX) '$.Description'
			) AS x
		),

		[IDEObjectListTypes] AS (
			SELECT
				x.[Type],
				x.[idx],
				x.[Description],
				x.[Description2],
				x.[Comments]
			FROM OPENJSON( @DtJson, '$.DTAccessLevel.IDEObjectListTypes' ) WITH (
				[Type] NVARCHAR(4000) '$.Type',
				[idx] INT '$.idx',
				[Description] NVARCHAR(MAX) '$.Description',
				[Description2] NVARCHAR(MAX) '$.Description2',
				[Comments] NVARCHAR(MAX) '$.Comments'
			) AS x
		),

		[Objects] AS (
			SELECT
				objs.[Type],
				objs.[Id],
				objs.[Name],
				objs.[Description],
				objs.[RoleType],
				olt.[Description] AS [TypeDescription]
			FROM (
				SELECT
					CAST( 'ObjectType' AS NVARCHAR(4000) ) AS [Type],
					CAST( [ObjectType] AS NVARCHAR(4000) ) AS [Id],
					CAST( [ObjectType] AS NVARCHAR(4000) ) AS [Name],
					CAST( [Description] AS NVARCHAR(MAX) ) AS [Description],
					CAST( 'RunTime' AS NVARCHAR(4000) ) AS [RoleType]
				FROM [IDEObjectTypes]

				UNION ALL

				SELECT
					'MVC_View',
					CAST( [ViewId] AS NVARCHAR(4000) ),
					CAST( [ViewName] AS NVARCHAR(4000) ),
					CAST( [Description] AS NVARCHAR(MAX) ),
					'RunTime'
				FROM [${ Prisma.raw( App_SystemSchema ) }].[MVC_Views]
				WHERE @AppArchitecture = 'MVC'

				UNION ALL

				SELECT
					'EP_WebPart',
					CAST( [WebPartId] AS NVARCHAR(4000) ),
					CAST( [Name] AS NVARCHAR(4000) ),
					CAST( NULL AS NVARCHAR(MAX) ),
					'RunTime'
				FROM [${ Prisma.raw( App_SystemSchema ) }].[WebParts]
				WHERE @AppArchitecture = 'Classic'

				UNION ALL

				SELECT
					'EP_REST_Resource_Verb',
					TRIM( [ResourceName] ) + ',' + TRIM( [Verb] ),
					TRIM( [ResourceName] ) + ',' + TRIM( [Verb] ),
					TRIM( [Verb] ) + ' - ' + TRIM( [ResourceName] ),
					'RunTime'
				FROM [${ Prisma.raw( App_BaseSchema ) }].[REST_Resource_Verbs]

				UNION ALL

				SELECT
					'[BPRequests]',
					CAST( [ProcessId] AS NVARCHAR(4000) ),
					CAST( [ProcessId] AS NVARCHAR(4000) ),
					CAST( [ProcessName] AS NVARCHAR(MAX) ),
					'RunTime'
				FROM [${ Prisma.raw( App_SystemSchema ) }].[BusinessProcess]

				UNION ALL

				SELECT
					'[BPRequests]',
					TRIM( [GridId] ) + ',' + TRIM( [ColumnId] ),
					TRIM( [GridId] ) + ',' + TRIM( [ColumnId] ),
					CASE
						WHEN [ColumnDescription] IS NOT NULL
							AND [ColumnDescription] <> ''
							THEN CAST( [ColumnDescription] AS NVARCHAR(MAX) )
						WHEN [ColumnName] IS NOT NULL
							AND [ColumnName] <> ''
							THEN CAST( [ColumnName] AS NVARCHAR(MAX) )
						ELSE CAST( [ColumnId] AS NVARCHAR(MAX) )
					END,
					'RunTime'
				FROM [${ Prisma.raw( App_SystemSchema ) }].[NoCode_Grid_Columns]
			) objs
			LEFT JOIN [IDEObjectListTypes] olt
				ON objs.[Type] = olt.[Type]
				OR (
					olt.[Type] = '[View]'
					AND objs.[Type] IN ( 'MVC_View', 'EP_WebPart' )
				)
		),

		[UserAccessLevel] AS (
			SELECT
				CAST( 'User' AS NVARCHAR(4000) ) AS [Type],
				CAST( [UserId] AS NVARCHAR(4000) ) AS [Id],
				CAST( [UserId] AS NVARCHAR(4000) ) AS [Name],
				CAST( TRIM( CONCAT( TRIM( [FirstName] ), ' ', TRIM( [LastName] ) ) ) AS NVARCHAR(MAX) ) AS [Description],
				CAST( NULL AS NVARCHAR(4000) ) AS [IsDefault],
				CAST( '' AS NVARCHAR(4000) ) AS [SubType],
				CAST( NULL AS NVARCHAR(MAX) ) AS [SubTypeDescription],
				CAST( 'RunTime' AS NVARCHAR(4000) ) AS [RoleType]
			FROM [${ Prisma.raw( Security_BaseSchema ) }].[EPUsers]

			UNION ALL

			SELECT
				'Authorization',
				[AuthorizationType],
				[AuthorizationType],
				[Description],
				[IsDefault],
				'',
				NULL,
				[RoleType]
			FROM [IDEAuthorizations]

			UNION ALL

			SELECT
				'Role',
				[Role],
				[Role],
				[Description],
				NULL,
				'',
				NULL,
				[RoleType]
			FROM [IDERoles]
			WHERE [Role] NOT IN (
				'System_Admin',
				'CanQAUpgradeDV',
				'CanQAUpgradeIDE',
				'CanQAUpgradeIDENoCode',
				'CanQAUpgradePD',
				'CanQAUpgradeQA',
				'CanUpgradeDV',
				'CanUpgradeIDE',
				'CanUpgradeIDENoCode',
				'CanUpgradePD',
				'CanUpgradeQA'
			)

			UNION ALL

			SELECT
				'ObjectList',
				oln.[ObjectList],
				oln.[ObjectList],
				oln.[Description],
				NULL,
				oln.[Type],
				olt.[Description],
				oln.[RoleType]
			FROM #IDEObjectListName oln
			LEFT JOIN [IDEObjectListTypes] olt
				ON oln.[Type] = olt.[Type]

			UNION ALL

			SELECT
				'Object',
				[Id],
				[Name],
				[Description],
				NULL,
				[Type],
				[TypeDescription],
				[RoleType]
			FROM [Objects]
		)
		SELECT * INTO #UserAccessLevel FROM [UserAccessLevel];

		-- -----------------------------------------------------------------
		-- Hierarchy: user -> authorization -> role -> object list -> object
		-- -----------------------------------------------------------------
		WITH
		[IDEAuthorizationRoles] AS (
			SELECT
				x.[AuthorizationType],
				x.[Role],
				x.[ChildRoleType],
				x.[RoleType]
			FROM OPENJSON( @DtJson, '$.DTAccessLevel.IDEAuthorizationRoles' ) WITH (
				[AuthorizationType] NVARCHAR(4000) '$.AuthorizationType',
				[Role] NVARCHAR(4000) '$.Role',
				[ChildRoleType] NVARCHAR(4000) '$.ChildRoleType',
				[RoleType] NVARCHAR(4000) '$.RoleType'
			) AS x

			UNION

			SELECT
				CAST( [AuthorizationType] AS NVARCHAR(4000) ),
				CAST( [Role] AS NVARCHAR(4000) ),
				CAST( [RoleType] AS NVARCHAR(4000) ),
				CAST( 'RunTime' AS NVARCHAR(4000) )
			FROM [${ Prisma.raw( App_BaseSchema ) }].[Security_Authorization_Roles]
		),

		[IDERoleObjectList] AS (
			SELECT
				x.[Role],
				x.[ObjectList],
				x.[RoleType]
			FROM OPENJSON( @DtJson, '$.DTAccessLevel.IDERoleObjectList' ) WITH (
				[Role] NVARCHAR(4000) '$.Role',
				[ObjectList] NVARCHAR(4000) '$.ObjectList',
				[RoleType] NVARCHAR(4000) '$.RoleType'
			) AS x

			UNION

			SELECT
				CAST( [Role] AS NVARCHAR(4000) ),
				CAST( [ObjectList] AS NVARCHAR(4000) ),
				CAST( 'RunTime' AS NVARCHAR(4000) )
			FROM [${ Prisma.raw( App_BaseSchema ) }].[Security_Role_ObjectList]
		),

		[IDEObjectList] AS (
			SELECT
				x.[ObjectList],
				x.[ObjectId],
				x.[RoleType]
			FROM OPENJSON( @DtJson, '$.DTAccessLevel.IDEObjectList' ) WITH (
				[ObjectList] NVARCHAR(4000) '$.ObjectList',
				[ObjectId] NVARCHAR(4000) '$.ObjectId',
				[RoleType] NVARCHAR(4000) '$.RoleType'
			) AS x

			UNION

			SELECT
				CAST( [ObjectList] AS NVARCHAR(4000) ),
				CAST( [ObjectId] AS NVARCHAR(4000) ),
				CAST( 'RunTime' AS NVARCHAR(4000) )
			FROM [${ Prisma.raw( App_BaseSchema ) }].[Security_ObjectList]
		),

		[Suar] AS (
			SELECT
				CAST( NULL AS NVARCHAR(4000) ) AS [UserId],
				[AuthorizationType],
				[RoleType],
				[Role],
				[ChildRoleType]
			FROM [IDEAuthorizationRoles]

			UNION ALL

			SELECT
				CAST( [UserId] AS NVARCHAR(4000) ),
				CAST( NULL AS NVARCHAR(4000) ),
				CAST( 'RunTime' AS NVARCHAR(4000) ),
				CAST( [Role] AS NVARCHAR(4000) ),
				CAST( [RoleType] AS NVARCHAR(4000) )
			FROM [${ Prisma.raw( App_BaseSchema ) }].[Security_User_Roles]
			WHERE @LevelType <> 'Authorization'
		),

		[Sol] AS (
			SELECT
				sol.[RoleType],
				sol.[ObjectList],
				sol.[ObjectId],
				soln.[RoleType] AS [ChildRoleType],
				soln.[Type]
			FROM [IDEObjectList] sol
			LEFT JOIN #IDEObjectListName soln
				ON soln.[RoleType] = sol.[RoleType]
				AND soln.[ObjectList] = sol.[ObjectList]
			WHERE soln.[Type] <> 'UserDefined'
		)

		SELECT DISTINCT
			CASE @LevelType
				WHEN 'User' THEN hier.[UserId]
				WHEN 'Authorization' THEN hier.[AuthorizationType]
				WHEN 'Role' THEN hier.[Role]
				WHEN 'ObjectList' THEN hier.[ObjectList]
				WHEN 'Object' THEN hier.[ObjectId]
			END AS [LevelTypeName],

			CASE @LevelType
				WHEN 'User' THEN
					CASE WHEN hier.[UserId] IS NULL THEN NULL ELSE 'RunTime' END
				WHEN 'Authorization' THEN hier.[AuthRoleType]
				WHEN 'Role' THEN hier.[RoleType]
				WHEN 'ObjectList' THEN hier.[ObjListRoleType]
				WHEN 'Object' THEN hier.[ObjRoleType]
			END AS [LevelRoleType],

			hier.*
		INTO #AccessLevelHierarchy
		FROM (
			SELECT DISTINCT
				COALESCE( CAST( sua.[UserId] AS NVARCHAR(4000) ), suar.[UserId] ) AS [UserId],
				COALESCE( CAST( sua.[AuthorizationType] AS NVARCHAR(4000) ), suar.[AuthorizationType] ) AS [AuthorizationType],
				suar.[RoleType] AS [AuthRoleType],
				COALESCE( suar.[Role], sro.[Role] ) AS [Role],
				COALESCE( suar.[ChildRoleType], sro.[RoleType], sol.[RoleType] ) AS [RoleType],
				COALESCE( sro.[ObjectList], sol.[ObjectList] ) AS [ObjectList],
				COALESCE( sol.[RoleType], sro.[RoleType] ) AS [ObjListRoleType],
				sol.[ObjectId],
				sol.[ChildRoleType] AS [ObjRoleType],
				sol.[Type] AS [ObjectType]
			FROM [${ Prisma.raw( App_BaseSchema ) }].[Security_User_Authorization] sua

			${ Prisma.raw( joinUserAuth ) } JOIN (
				SELECT *
				FROM [Suar]
			) suar
				ON suar.[RoleType] = 'RunTime'
				AND (
					suar.[AuthorizationType] = sua.[AuthorizationType]
					OR suar.[UserId] = CAST( sua.[UserId] AS NVARCHAR(4000) )
				)

			${ Prisma.raw( joinUserAuthRole ) } JOIN [IDERoleObjectList] sro
				ON sro.[RoleType] = suar.[ChildRoleType]
				AND sro.[Role] = suar.[Role]

			${ Prisma.raw( joinRoleObjList ) } JOIN [Sol] sol
				ON sol.[RoleType] = sro.[RoleType]
				AND sol.[ObjectList] = sro.[ObjectList]

			WHERE @ExcludeRelated = 0
		) hier;

		-- -----------------------------------------------------------------
		-- Levels that will be returned
		-- -----------------------------------------------------------------
		SELECT ual.*
		INTO #FilteredLevels
		FROM #UserAccessLevel ual
		WHERE ual.[Name] <> ''
			AND (
				ual.[RoleType] = 'RunTime'
				OR ual.[Type] IN ( 'Authorization', 'Role', 'ObjectList' )
			)
			AND (
				@FamilyRoleType IN ( ual.[RoleType], '' )
				OR EXISTS (
					SELECT 1
					FROM #AccessLevelHierarchy alh
					WHERE alh.[LevelTypeName] = ual.[Name]
						AND alh.[LevelRoleType] = ual.[RoleType]
						AND alh.[AuthRoleType] = @FamilyRoleType
						AND alh.[RoleType] = @FamilyRoleType
						AND alh.[ObjListRoleType] = @FamilyRoleType
						AND alh.[ObjRoleType] = @FamilyRoleType
				)
			)
			AND ual.[Type] = @LevelType
			AND @LevelName IN ( ual.[Name], '' )
			AND @IsDefault IN ( COALESCE( ual.[IsDefault], '' ), '' )
			AND (
				@SubType IN ( ual.[SubType], '' )
				OR (
					@SubType = '[View]'
					AND ual.[SubType] IN ( 'EP_WebPart', 'MVC_View' )
				)
				OR (
					@SubType IN ( 'NewBPRequests', 'ExistingBPRequests' )
					AND ual.[SubType] = '[BPRequests]'
				)
			)
			AND (
				@SearchText = '' OR (
					ual.[Name] LIKE @SearchText
					OR ual.[Description] LIKE @SearchText
				)
			)
			AND (
				(
					@RoleType = ''
					AND ual.[RoleType] <> 'DesignTimeClassic'
				)
				OR ual.[RoleType] = @RoleType
			)
			AND NOT EXISTS (
				SELECT 1
				FROM OPENJSON( @ExclusionsJson ) e
				WHERE e.[value] = ual.[Id]
			);

		-- Only the hierarchy rows that belong to a level we are going to return.
		SELECT h.*
		INTO #Hier
		FROM #AccessLevelHierarchy h
		INNER JOIN (
			SELECT DISTINCT [Name], [RoleType]
			FROM #FilteredLevels
		) k
			ON k.[Name] = h.[LevelTypeName]
			AND k.[RoleType] = h.[LevelRoleType];

		-- -----------------------------------------------------------------
		-- One JSON list per level and kind (FOR JSON PATH replaces jsonb_agg)
		-- -----------------------------------------------------------------
		WITH
		[UsersAgg] AS (
			SELECT
				k.[LevelTypeName],
				k.[LevelRoleType],
				(
					SELECT DISTINCT
						CAST( CASE WHEN ual.[Name] IS NOT NULL THEN 1 ELSE 0 END AS BIT ) AS [Exists],
						d.[UserId] AS [Id],
						ual.[Description] AS [Description],
						d.[AuthRoleType] AS [RoleType]
					FROM (
						SELECT DISTINCT [LevelTypeName], [LevelRoleType], [UserId], [AuthRoleType]
						FROM #Hier
						WHERE [UserId] IS NOT NULL
					) d
					LEFT JOIN #UserAccessLevel ual
						ON ual.[Type] = 'User'
						AND ual.[Name] = d.[UserId]
						AND ual.[RoleType] = 'RunTime'
					WHERE d.[LevelTypeName] = k.[LevelTypeName]
						AND d.[LevelRoleType] = k.[LevelRoleType]
					FOR JSON PATH, INCLUDE_NULL_VALUES
				) AS [Users]
			FROM (
				SELECT DISTINCT [LevelTypeName], [LevelRoleType]
				FROM #Hier
				WHERE [UserId] IS NOT NULL
			) k
		),

		[AuthTypesAgg] AS (
			SELECT
				k.[LevelTypeName],
				k.[LevelRoleType],
				(
					SELECT DISTINCT
						CAST( CASE WHEN ual.[Name] IS NOT NULL THEN 1 ELSE 0 END AS BIT ) AS [Exists],
						d.[AuthorizationType] AS [Name],
						ual.[Description] AS [Description],
						ual.[IsDefault] AS [IsDefault],
						d.[AuthRoleType] AS [RoleType]
					FROM (
						SELECT DISTINCT [LevelTypeName], [LevelRoleType], [AuthorizationType], [AuthRoleType]
						FROM #Hier
						WHERE [AuthorizationType] IS NOT NULL
					) d
					LEFT JOIN #UserAccessLevel ual
						ON ual.[Type] = 'Authorization'
						AND ual.[Name] = d.[AuthorizationType]
						AND ual.[RoleType] = 'RunTime'
					WHERE d.[LevelTypeName] = k.[LevelTypeName]
						AND d.[LevelRoleType] = k.[LevelRoleType]
					FOR JSON PATH, INCLUDE_NULL_VALUES
				) AS [AuthTypes]
			FROM (
				SELECT DISTINCT [LevelTypeName], [LevelRoleType]
				FROM #Hier
				WHERE [AuthorizationType] IS NOT NULL
			) k
		),

		[RolesAgg] AS (
			SELECT
				k.[LevelTypeName],
				k.[LevelRoleType],
				(
					SELECT DISTINCT
						CAST( CASE WHEN ual.[Name] IS NOT NULL THEN 1 ELSE 0 END AS BIT ) AS [Exists],
						d.[Role] AS [Name],
						ual.[Description] AS [Description],
						d.[RoleType] AS [RoleType]
					FROM (
						SELECT DISTINCT [LevelTypeName], [LevelRoleType], [Role], [RoleType]
						FROM #Hier
						WHERE [Role] IS NOT NULL
					) d
					LEFT JOIN #UserAccessLevel ual
						ON ual.[Type] = 'Role'
						AND ual.[Name] = d.[Role]
						AND ual.[RoleType] = d.[RoleType]
					WHERE d.[LevelTypeName] = k.[LevelTypeName]
						AND d.[LevelRoleType] = k.[LevelRoleType]
					FOR JSON PATH, INCLUDE_NULL_VALUES
				) AS [Roles]
			FROM (
				SELECT DISTINCT [LevelTypeName], [LevelRoleType]
				FROM #Hier
				WHERE [Role] IS NOT NULL
			) k
		),

		[ObjectListsAgg] AS (
			SELECT
				k.[LevelTypeName],
				k.[LevelRoleType],
				(
					SELECT DISTINCT
						CAST( CASE WHEN ual.[Name] IS NOT NULL THEN 1 ELSE 0 END AS BIT ) AS [Exists],
						d.[ObjectList] AS [Name],
						ual.[Description] AS [Description],
						ual.[SubType] AS [ListType],
						d.[ObjListRoleType] AS [RoleType]
					FROM (
						SELECT DISTINCT [LevelTypeName], [LevelRoleType], [ObjectList], [ObjListRoleType]
						FROM #Hier
						WHERE [ObjectList] IS NOT NULL
					) d
					LEFT JOIN #UserAccessLevel ual
						ON ual.[Type] = 'ObjectList'
						AND ual.[Name] = d.[ObjectList]
						AND ual.[RoleType] = d.[ObjListRoleType]
					WHERE d.[LevelTypeName] = k.[LevelTypeName]
						AND d.[LevelRoleType] = k.[LevelRoleType]
					FOR JSON PATH, INCLUDE_NULL_VALUES
				) AS [ObjectLists]
			FROM (
				SELECT DISTINCT [LevelTypeName], [LevelRoleType]
				FROM #Hier
				WHERE [ObjectList] IS NOT NULL
			) k
		),

		[ObjectsAgg] AS (
			SELECT
				k.[LevelTypeName],
				k.[LevelRoleType],
				(
					SELECT DISTINCT
						d.[ObjectType] AS [Type],
						d.[ObjectId] AS [Id],
						CASE
							WHEN ual.[Name] IS NOT NULL
								AND ual.[Name] <> d.[ObjectId]
								THEN d.[ObjectId] + ' (' + TRIM( ual.[Name] ) + ')'
							ELSE d.[ObjectId]
						END AS [Name],
						d.[ObjRoleType] AS [RoleType]
					FROM (
						SELECT DISTINCT [LevelTypeName], [LevelRoleType], [ObjectType], [ObjectId], [ObjRoleType]
						FROM #Hier
						WHERE [ObjectId] IS NOT NULL
					) d
					LEFT JOIN #UserAccessLevel ual
						ON ual.[Type] = 'Object'
						AND ual.[Id] = d.[ObjectId]
						AND ual.[RoleType] = d.[ObjRoleType]
					WHERE d.[LevelTypeName] = k.[LevelTypeName]
						AND d.[LevelRoleType] = k.[LevelRoleType]
					FOR JSON PATH, INCLUDE_NULL_VALUES
				) AS [Objects]
			FROM (
				SELECT DISTINCT [LevelTypeName], [LevelRoleType]
				FROM #Hier
				WHERE [ObjectId] IS NOT NULL
			) k
		)

		SELECT
			fl.[Type],
			fl.[Id],
			fl.[Name],
			fl.[Description],
			fl.[IsDefault],
			fl.[SubType],
			fl.[SubTypeDescription],
			fl.[RoleType],
			COALESCE( ua.[Users],       '[]' ) AS [Users],
			COALESCE( aa.[AuthTypes],   '[]' ) AS [AuthTypes],
			COALESCE( ra.[Roles],       '[]' ) AS [Roles],
			COALESCE( oa.[ObjectLists], '[]' ) AS [ObjectLists],
			COALESCE( oba.[Objects],    '[]' ) AS [Objects]
		FROM #FilteredLevels fl
		LEFT JOIN [UsersAgg] ua
			ON ua.[LevelTypeName] = fl.[Name] AND ua.[LevelRoleType] = fl.[RoleType]
		LEFT JOIN [AuthTypesAgg] aa
			ON aa.[LevelTypeName] = fl.[Name] AND aa.[LevelRoleType] = fl.[RoleType]
		LEFT JOIN [RolesAgg] ra
			ON ra.[LevelTypeName] = fl.[Name] AND ra.[LevelRoleType] = fl.[RoleType]
		LEFT JOIN [ObjectListsAgg] oa
			ON oa.[LevelTypeName] = fl.[Name] AND oa.[LevelRoleType] = fl.[RoleType]
		LEFT JOIN [ObjectsAgg] oba
			ON oba.[LevelTypeName] = fl.[Name] AND oba.[LevelRoleType] = fl.[RoleType]
		ORDER BY
			[${ Prisma.raw( safeSortBy ) }] ${ Prisma.raw( safeSortOrder ) },
			CASE
				WHEN fl.[RoleType] IN ( 'DesignTimeMVC', 'DesignTimeClassic' )
					THEN 1
				ELSE 0
			END ASC;
	`;

	if ( !rawRow ) {
		return undefined;
	}

	// jsonb columns were parsed by the Postgres driver; SQL Server returns JSON text.
	return {
		...rawRow,
		Users: parseJsonList< AccessLevelRow[ 'Users' ] >( rawRow.Users ),
		AuthTypes: parseJsonList< AccessLevelRow[ 'AuthTypes' ] >( rawRow.AuthTypes ),
		Roles: parseJsonList< AccessLevelRow[ 'Roles' ] >( rawRow.Roles ),
		ObjectLists: parseJsonList< AccessLevelRow[ 'ObjectLists' ] >( rawRow.ObjectLists ),
		Objects: parseJsonList< AccessLevelRow[ 'Objects' ] >( rawRow.Objects )
	} as AccessLevelRow;

}

async function getTablePaths( { tablePath = '', connectionInstance = 'Application' }: { tablePath?: string; connectionInstance?: string; } ) {

	const ServerType = 'MS';

	const {
		App_SystemPath,
		App_BasePath,
		App_DataPath,
		Connector_SystemPath
	} = getSchemas( envTenantApp );

	const schemaNameNeeded =
		ServerType === 'MS' &&
		tablePath.length > 0 &&
		tablePath.replace( /[0-9]/g, '' ) === '';
	let schemaNameFromId: string | undefined = undefined;

	if ( schemaNameNeeded ) {

		const [ { Name } ] = await getPrisma( ConnectionInstanceToPath[ connectionInstance ] ).$queryRaw<
			{ Id: string; Name: string; }[]
		>`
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

}

export async function runInquire2() {

	const tablePath = '9',
		connectionInstance = 'Application',
		columnNameTypeFilter = '',
		recordsFilter = '',
		tableNameFilter = '',
		tableNameExact = '',
		indexFilter: string = '',
		hasAnyIdx = indexFilter === '!!',
		noColumnlessTables = '',
		hasNoPK = indexFilter === '!' || indexFilter.includes( '!PK' ),
		hasPK = !hasNoPK && indexFilter.includes( 'PK' ),
		hasNoOtherIdx = indexFilter === '!' || indexFilter.includes( '!*' ),
		hasOtherIdx = !hasNoOtherIdx && indexFilter.includes( '*' );

	const {
		tablePaths,
		dbName
	} = await getTablePaths( {
		tablePath,
		connectionInstance
	} );

	const dbNamePrefix = dbName ?? '';
	const noPaging = false;
	const pageSize = 20, page = 1;
	const skip = pageSize ? ( page - 1 ) * pageSize : 0;

	const results = await getPrisma( ConnectionInstanceToPath[ connectionInstance ] ).$queryRaw< {
	}[] >`
		DECLARE @TablePaths NVARCHAR(MAX) = ${ JSON.stringify( tablePaths ) };

		WITH tblPaths AS (
			SELECT
				JSON_VALUE(tp.value, '$.Schema') AS PathSchema
			FROM OPENJSON(@TablePaths) tp
			WHERE
				LEN(${ tablePath }) = 0
				OR TRY_CAST(${ tablePath } AS INT) IS NOT NULL
				OR JSON_VALUE(tp.value, '$.Schema') = ${ tablePath }
		),
		idxs AS (
			SELECT
				i.object_id,
				i.index_id,
				i.name,
				i.type,
				i.type_desc,
				IIF(i.is_primary_key = 'True', 'True', 'False') AS is_primary_key
			FROM ${ Prisma.raw( dbNamePrefix ) }.sys.indexes i
			WHERE
				${ noPaging } = 0 AND
				type != 0

		),
		IndexCols AS (
			SELECT
				ic.object_id AS TableId,
				ic.column_id AS ColumnId,
				ic.index_id AS Id,
				ic.key_ordinal AS IdxColId,
				i.name AS Name,
				i.type_desc AS Type,
				i.is_primary_key AS IsPK
			FROM ${ Prisma.raw( dbNamePrefix ) }.sys.index_columns ic

			LEFT JOIN idxs i
			ON i.object_id = ic.object_id AND i.index_id = ic.index_id
			WHERE ${ noPaging } = 0
		),
		Columns AS (
			SELECT *,
				CASE
					WHEN Type = 'NUMERIC' OR Type = 'Decimal'
						THEN RTRIM(Type) + '(' + RTRIM(Precision) + ',' + RTRIM(Scale) + ')'
					WHEN Type LIKE '%CHAR%' OR Type LIKE '%BINARY%'
						THEN RTRIM(Type) + '(' + IIF(Size = -1, 'MAX', LTRIM(STR(Size))) + ')'
					ELSE Type
				END AS DataType
			FROM (
				SELECT
					c.object_id AS TableId,
					c.column_id AS Id,
					c.name AS Name,
					UPPER(ct.name) AS Type,
					IIF(c.max_length > 0 AND UPPER(ct.name) LIKE 'N%CHAR', c.max_length/2, c.max_length) AS Size,
					c.precision AS Precision,
					c.scale AS Scale,
					d.name AS DefaultConstraint,
					CASE
						WHEN ct.name LIKE '%CHAR%' OR ct.name = '%TEXT%' THEN ''''''
						WHEN ct.name LIKE '%DATETIME%' THEN '''1900/01/01'''
						WHEN ct.name = 'TIME' THEN '''12:00 AM'''
						ELSE '0'
					END AS DefaultValue,
					IIF(c.is_nullable = 'False', 'False', 'True') AS Nullable,
					(
						SELECT
							Id AS [Id],
							IdxColId AS [IdxColId],
							Name AS [Name],
							Type AS [Type],
							IsPK AS [IsPK]
						FROM IndexCols i
						WHERE i.TableId = c.object_id
							AND i.ColumnId = c.column_id
						FOR JSON PATH
					) AS [Indexes]

				FROM ${ Prisma.raw( dbNamePrefix ) }.sys.columns c

				INNER JOIN ${ Prisma.raw( dbNamePrefix ) }.sys.types ct
				ON ct.user_type_id = c.user_type_id

				LEFT JOIN ${ Prisma.raw( dbNamePrefix ) }.sys.default_constraints d
				ON d.parent_column_id = c.column_id
					AND d.parent_object_id = c.object_id

				WHERE
					${ noPaging } = 0
			) cols
		),
		TableSizes AS (
			SELECT
				t.name AS TableName,
				s.name AS SchemaName,
				si.rows AS [RowCount],
				si.used * 8192 AS Size

			FROM ${ Prisma.raw( dbNamePrefix ) }.sys.tables t

			LEFT OUTER JOIN ${ Prisma.raw( dbNamePrefix ) }.sys.schemas s
			ON t.schema_id = s.schema_id

			INNER JOIN (
				SELECT id, MAX(rows) AS rows, SUM(CAST(used AS BIGINT)) as used
				FROM ${ Prisma.raw( dbNamePrefix ) }.sys.sysindexes
				GROUP BY id
			) si
			ON t.object_id = si.id

			WHERE
				${ noPaging } = 0 AND
				t.name NOT LIKE 'dt%' 
				AND t.is_ms_shipped = 0
		),
		Tables AS (
			SELECT
				s.name AS [Schema],
				t.name AS Name,
				ts.[RowCount] AS [RowCount],
				ts.Size AS TableSize,
				t.create_date AS CreatedOn,
				t.modify_date AS UpdatedOn,
				JSON_QUERY((
					SELECT
						Id AS [Id],
						Name AS [Name],
						Type AS [Type],
						DataType AS [DataType],
						DataType AS [DisplayType],
						Size AS [Size],
						Precision AS [Precision],
						Scale AS [Scale],
						DefaultConstraint AS [DefaultConstraint],
						DefaultValue AS [DefaultValue],
						Nullable AS [Nullable],
						IIF(
							JSON_VALUE(c.Indexes, '$[0].IsPK') = 'True',
							'True',
							'False'
						) AS [IsPK],
						JSON_QUERY([Indexes]) AS [Indexes]
					FROM Columns c
					WHERE c.TableId = t.object_id
						AND c.Name LIKE CONCAT('%', ${ columnNameTypeFilter }, '%')
						AND c.Type LIKE CONCAT('%', ${ columnNameTypeFilter }, '%')
					FOR JSON PATH
				)) AS Columns,
				JSON_QUERY((
					SELECT
						idxs.index_id AS [Id],
						idxs.name AS [Name],
						idxs.type_desc AS [Type],
						IIF(idxs.is_primary_key = 'True', 'True', 'False') AS [IsPK],
						JSON_QUERY((
							SELECT
								ic.key_ordinal AS [IdxColId],
								c.Id AS [Id],
								c.Name AS [Name],
								c.Type AS [Type],
								c.DataType AS [DataType]
							FROM ${ Prisma.raw( dbNamePrefix ) }.sys.index_columns ic

							LEFT JOIN Columns c
								ON c.TableId = ic.object_id
								AND c.Id = ic.column_id

							WHERE
								${ noPaging } = 0 AND
								idxs.object_id = ic.object_id
								AND idxs.index_id = ic.index_id

							ORDER BY ic.key_ordinal ASC
							FOR JSON PATH
						)) AS [Columns]
					FROM idxs
					WHERE
						${ noPaging } = 0 AND
						idxs.object_id = t.object_id
					FOR JSON PATH
				)) AS Indexes,
				CASE WHEN i.PK > 0 THEN 'True' ELSE 'False' END AS HasPK,
				CASE WHEN i.OtherIndex > 0 THEN 'True' ELSE 'False' END AS HasOtherIndex

			FROM ${ Prisma.raw( dbNamePrefix ) }.sys.tables t
			INNER JOIN ${ Prisma.raw( dbNamePrefix ) }.sys.schemas s
			ON s.schema_id = t.schema_id
				AND (
					LEN(${ tablePath }) = 0
					OR (TRY_CAST(${ tablePath } AS INT) IS NULL AND s.name = ${ tablePath })
					OR s.schema_id = TRY_CAST(${ tablePath } AS INT)
				)
				AND (
					${ connectionInstance } NOT IN ('IDE', 'Application')
					OR s.name IN (SELECT PathSchema FROM tblPaths)
				)

			LEFT JOIN TableSizes ts
			ON t.name = ts.TableName
				AND s.name = ts.SchemaName
			
			LEFT JOIN (
				SELECT object_id,
					[True] AS PK,
					[False] AS OtherIndex
				FROM (
					SELECT object_id, object_id AS [obj_id], is_primary_key
					FROM idxs
				) indexes
				PIVOT (
					COUNT(obj_id)
					FOR is_primary_key IN ([True], [False])
				) pvt
			) i
			ON t.object_id = i.object_id

			WHERE (
				CASE
					WHEN ${ recordsFilter } = '!0' THEN IIF(ts.[RowCount] > 0, 1, 0)
					WHEN ${ recordsFilter } = '0' THEN IIF(ts.[RowCount] = 0, 1, 0)
					ELSE 1
				END = 1
			)
		)

		SELECT *
		FROM Tables t
		WHERE
			t.Name LIKE CONCAT('%', ${ tableNameFilter }, '%') AND
			${ tableNameExact } IN (t.Name, '') AND
			(
				${ noPaging } = 1 OR (
					(${ noColumnlessTables } <> 'True' OR t.Columns IS NOT NULL) AND
					(${ hasAnyIdx } = 0 OR t.Indexes IS NOT NULL) AND
					(${ hasPK } = 0 OR t.HasPK = 'True') AND
					(${ hasNoPK } = 0 OR t.HasPK = 'False') AND
					(${ hasOtherIdx } = 0 OR t.HasOtherIndex = 'True') AND
					(${ hasNoOtherIdx } = 0 OR t.HasOtherIndex = 'False')
				)
			)
		ORDER BY
			(SELECT NULL)

		${ !noPaging ? Prisma.raw( `
			OFFSET ${ skip } ROWS
				
			FETCH NEXT ${ pageSize } ROWS ONLY
		` ) : Prisma.raw( '' ) }
	`;

	// await saveJsonToFile( './tables.json', results );
	console.log( `results`, results );

}

async function main() {

	if ( !prismaIDE || !prismaSystem || !prismaBase || !prismaBaseSystemIDE || !prismaSecurityBase || !prismaConnectorSystem )
		return;

	try {

		// await seedApp();
		await runInquire2();

	} catch ( error ) {

		console.log( 'Error seeding!', error );

	}

}

main()
	.catch( ( e ) => {
		console.error( '❌ Error seeding database:', e );
		process.exit( 1 );
	} )
	.finally( async () => {
		await prismaIDE.$disconnect();
		await prismaBaseSystemIDE.$disconnect();
		await prismaSystem.$disconnect();
		await prismaBase.$disconnect();
	} );
