import { defaultInquireSearchOptions, defaultInquireSortOrder } from '#/constants/misc';
import { inquireSearchSchema } from '#/schemas/misc';
import { stripSearchParams } from '@tanstack/react-router';
import * as z from 'zod';

// #region Files

export const FilesSearchSchema = z.object( {
	folderPath: z.array( z.string() ).default( [] ),
	sortBy: z.string().default( 'fileName' ),
	sortOrder: z.enum( [ 'ASC', 'DESC' ] ).default( 'ASC' )
} );

export const FilesSearchMiddleware = stripSearchParams< z.infer< typeof FilesSearchSchema > > ( {
	folderPath: [],
	sortBy: 'fileName',
	sortOrder: 'ASC'
} );

// #endregion

// #region Applications

export const ApplicationsSearchSchema = inquireSearchSchema( {
	defaultFilters: { archived: '' }
} );

export const ApplicationsSearchMiddleware = stripSearchParams< z.infer< typeof ApplicationsSearchSchema > >( {
	...defaultInquireSearchOptions,
	sortOrder: [ defaultInquireSortOrder ],
	filters: { archived: '' }
} );

// #endregion

// #region BatchJobs

export const BatchJobsSearchSchema = inquireSearchSchema( {
	defaultFilters: {
		filter: '',
		designMode: ''
	},
	sortColumns: [ [ 'bj."Name"', 'bj."LastRunDateTime"', 'bj."Enabled"' ] ],
	defaultSort: [ 'bj."Name"' ]
} );

export const BatchJobsSearchMiddleware = stripSearchParams< z.infer< typeof BatchJobsSearchSchema > >( {
	...defaultInquireSearchOptions,
	sortOrder: [ defaultInquireSortOrder ],
	sortBy: [ 'bj."Name"' ],
	filters: { filter: '', designMode: '' }
} );

// #endregion

// #region BusinessProcessCategoryHome

export const BusinessProcessCategoryHomeSearchSchema = inquireSearchSchema( {
	defaultFilters: {
		categoryCodeId: ''
	},
	sortColumns: [ [ 'processName', 'idx' ] ],
	defaultSort: [ 'processName' ]
} );

export const BusinessProcessCategoryHomeSearchMiddleware = stripSearchParams< z.infer< typeof BusinessProcessCategoryHomeSearchSchema > >( {
	...defaultInquireSearchOptions,
	sortOrder: [ defaultInquireSortOrder ],
	sortBy: [ 'processName' ],
	filters: { categoryCodeId: '' }
} );

// #endregion

// #region BusinessProcessCategoryList

export const BusinessProcessCategoryListSearchSchema = inquireSearchSchema( {
	defaultFilters: {
		filter: ''
	},
	sortColumns: [ [ 'Name', 'Description' ] ],
	defaultSort: [ 'Name' ]
} );

export const BusinessProcessCategoryListSearchMiddleware = stripSearchParams< z.infer< typeof BusinessProcessCategoryListSearchSchema > >( {
	...defaultInquireSearchOptions,
	sortOrder: [ defaultInquireSortOrder ],
	sortBy: [ 'Name' ],
	filters: { filter: '' }
} );

// #endregion

// #region BusinessProcesses

export const BusinessProcessesSearchSchema = inquireSearchSchema( {
	defaultFilters: {
		filter: '',
		category: ''
	},
	sortColumns: [ [ 'ProcessName', 'ProcessDescription', 'Category' ] ],
	defaultSort: [ 'ProcessName' ]
} );

export const BusinessProcessesSearchMiddleware = stripSearchParams< z.infer< typeof BusinessProcessesSearchSchema > >( {
	...defaultInquireSearchOptions,
	sortOrder: [ defaultInquireSortOrder ],
	sortBy: [ 'ProcessName' ],
	filters: { filter: '', category: '' }
} );

// #endregion

// #region Configurations

// export const ConfigurationsVariableSearchSchema = z.object( {
// 	secondarySortBy: z.string().default( 'Variable' ),
// 	secondarySortOrder: z.enum( [ 'ASC', 'DESC' ] ).default( 'ASC' )
// } );

export const ConfigurationsSearchSchema = inquireSearchSchema( {
	defaultFilters: {
		filter: '',
		configuration: ''
	},
	sortColumns: [ [ 'Configuration', 'Count' ], [ 'Variable' ] ],
	defaultSort: [ 'Configuration', 'Variable' ],
	getAll: true
} );

export const ConfigurationsSearchMiddleware = stripSearchParams< z.infer< typeof ConfigurationsSearchSchema > >( {
	...defaultInquireSearchOptions,
	sortOrder: [ defaultInquireSortOrder ],
	sortBy: [ 'Configuration', 'Variable' ],
	filters: { filter: '', category: '' }
} );

// #endregion

// #region Datasources

export const DatasourcesSearchSchema = inquireSearchSchema( {
	defaultFilters: { filter: '' },
	sortColumns: [ [ 'GridName', 'GridDescription', 'ConnectionInstance', 'TableName', 'DefaultSortColumn', 'DefaultSortOrder', 'PageName', 'PageTitle' ] ],
	defaultSort: [ 'GridName' ]
} );

export const DatasourcesSearchMiddleware = stripSearchParams< z.infer< typeof DatasourcesSearchSchema > >( {
	...defaultInquireSearchOptions,
	sortOrder: [ defaultInquireSortOrder ],
	sortBy: [ 'GridName' ],
	filters: { filter: '' }
} );

// #endregion

// #region Jobs

export const JobsSearchSchema = inquireSearchSchema( {
	defaultFilters: { archive: '' },
	sortColumns: [ [ 'Name', 'Description' ] ],
	defaultSort: [ 'Name' ]
} );

export const JobsSearchMiddleware = stripSearchParams< z.infer< typeof JobsSearchSchema > >( {
	...defaultInquireSearchOptions,
	sortOrder: [ defaultInquireSortOrder ],
	sortBy: [ 'Name' ],
	filters: { filter: '' }
} );

// #endregion

// #region ManageUsers

export const ManageUsersSearchSchema = inquireSearchSchema( {
	defaultFilters: { filter: '', auth: '', identityProvider: '', hasAuth: '' },
	sortColumns: [ [ 'userId', 'firstName', 'lastName', 'authorizationType' ] ],
	defaultSort: [ 'userId' ]
} );

export const ManageUsersSearchMiddleware = stripSearchParams< z.infer< typeof ManageUsersSearchSchema > >( {
	...defaultInquireSearchOptions,
	sortOrder: [ defaultInquireSortOrder ],
	filters: { filter: '', auth: '', identityProvider: '', hasAuth: '' },
	sortBy: [ 'userId' ]
} );

// #endregion

// #region MenuItems

export const MenuItemsSearchSchema = inquireSearchSchema( {
	defaultFilters: { filter: '' },
	sortColumns: [ [ 'Name', 'Description', 'NavigationUrl', 'WinAttribute', 'Target' ] ],
	defaultSort: [ 'Name' ]
} );

export const MenuItemsSearchMiddleware = stripSearchParams< z.infer< typeof MenuItemsSearchSchema > >( {
	...defaultInquireSearchOptions,
	sortOrder: [ defaultInquireSortOrder ],
	sortBy: [ 'Name' ],
	filters: { filter: '' }
} );

// #endregion

// #region Menus

export const MenusSearchSchema = inquireSearchSchema( {
	defaultFilters: { filter: '' },
	sortColumns: [ [ 'Name', 'Description' ] ],
	defaultSort: [ 'Name' ]
} );

export const MenusSearchMiddleware = stripSearchParams< z.infer< typeof MenusSearchSchema > >( {
	...defaultInquireSearchOptions,
	sortOrder: [ defaultInquireSortOrder ],
	sortBy: [ 'Name' ],
	filters: { filter: '' }
} );

// #endregion

// #region Methods

export const MethodsSearchSchema = inquireSearchSchema( {
	defaultFilters: { designMode: '', filter: '' },
	sortColumns: [ [ 'MethodName', 'MethodDescription' ] ],
	defaultSort: [ 'MethodName' ]
} );

export const MethodsSearchMiddleware = stripSearchParams< z.infer< typeof MethodsSearchSchema > >( {
	...defaultInquireSearchOptions,
	sortOrder: [ defaultInquireSortOrder ],
	sortBy: [ 'MethodName' ],
	filters: { filter: '' }
} );

// #endregion

// #region NameValueCollections

export const NameValueCollectionsSearchSchema = inquireSearchSchema( {
	defaultFilters: { filter: '' },
	sortColumns: [ [ 'Name', 'Description' ] ],
	defaultSort: [ 'Name' ]
} );

export const NameValueCollectionsSearchMiddleware = stripSearchParams< z.infer< typeof NameValueCollectionsSearchSchema > >( {
	...defaultInquireSearchOptions,
	sortOrder: [ defaultInquireSortOrder ],
	sortBy: [ 'Name' ],
	filters: { filter: '' }
} );

// #endregion

// #region NameValues

export const NameValuesSearchSchema = inquireSearchSchema( {
	defaultFilters: { filter: '', name: '' },
	sortColumns: [ [ 'idx', 'NameValue', 'NameValueDescription' ] ],
	defaultSort: [ 'idx' ]
} );

export const NameValuesSearchMiddleware = stripSearchParams< z.infer< typeof NameValuesSearchSchema > >( {
	...defaultInquireSearchOptions,
	sortOrder: [ defaultInquireSortOrder ],
	sortBy: [ 'idx' ],
	filters: { filter: '', name: '' }
} );

// #endregion

// #region Projects

export const ProjectsSearchSchema = inquireSearchSchema( {
	defaultFilters: { projectId: '', includeFinishedProjects: 'False', filter: '', objectName: '', currentEnv: '' },
	getAll: true
} );

export const ProjectsSearchMiddleware = stripSearchParams< z.infer< typeof ProjectsSearchSchema > >( {
	...defaultInquireSearchOptions,
	sortOrder: [ defaultInquireSortOrder ],
	filters: { projectId: '', includeFinishedProjects: 'False', filter: '', objectName: '', currentEnv: '' }
} );

// #endregion

// #region ProjectsHistory

export const ProjectsHistorySearchSchema = inquireSearchSchema( {
	defaultFilters: { projectId: '', includeFinishedProjects: 'True', filter: '', objectName: '', currentEnv: '' },
	sortColumns: [ [ 'projectId', 'name', 'description', 'datePromotedToPD' ] ],
	defaultSort: [ 'projectId' ],
	defaultSortOrder: [ 'DESC' ]
} );

export const ProjectsHistorySearchMiddleware = stripSearchParams< z.infer< typeof ProjectsHistorySearchSchema > >( {
	...defaultInquireSearchOptions,
	filters: { projectId: '', includeFinishedProjects: 'True', filter: '', objectName: '', currentEnv: '' },
	sortOrder: [ 'DESC' ]
} );

// #endregion

// #region ReadUpdateDatabaseRecords

export const ReadUpdateDatabaseRecordsSearchSchema = inquireSearchSchema( {
	defaultFilters: { schema: '', tableName: '' }
} );

export const ReadUpdateDatabaseRecordsSearchMiddleware = stripSearchParams< z.infer< typeof ReadUpdateDatabaseRecordsSearchSchema > >( {
	...defaultInquireSearchOptions,
	sortOrder: [ defaultInquireSortOrder ],
	filters: { schema: '', tableName: '' }
} );

// #endregion

// #region RESTAPIs

export const RESTAPIsSearchSchema = inquireSearchSchema( {
	defaultFilters: { filter: '' },
	sortColumns: [ [ 'resourceName', 'description', 'hasGet', 'hasPost', 'hasDelete', 'hasPut' ] ],
	defaultSort: [ 'resourceName' ]
} );

export const RESTAPIsSearchMiddleware = stripSearchParams< z.infer< typeof RESTAPIsSearchSchema > >( {
	...defaultInquireSearchOptions,
	sortOrder: [ defaultInquireSortOrder ],
	filters: { filter: '' },
	sortBy: [ 'resourceName' ]
} );

// #endregion

// #region Tasks

export const TasksSearchSchema = inquireSearchSchema( {
	defaultFilters: { filter: '' },
	sortColumns: [ [ 'TaskNumber', 'TaskName', 'Name', 'CreatedBy', 'CreatedOn', 'UpdatedOn', 'AssignedTo', 'Type', 'Status', 'Priority' ] ],
	defaultSort: [ 'TaskNumber' ],
	defaultSortOrder: [ 'DESC' ]
} );

export const TasksSearchMiddleware = stripSearchParams< z.infer< typeof TasksSearchSchema > >( {
	...defaultInquireSearchOptions,
	filters: { filter: '' },
	sortBy: [ 'TaskNumber' ],
	sortOrder: [ 'DESC' ]
} );

// #endregion

// #region ViewDatabaseTables

export const ViewDatabaseTablesSearchSchema = inquireSearchSchema( {
	defaultFilters: {
		Schema: '',
		TableName: ''
	},
	sortColumns: [ [ 'n.nspname', 'c.relname', 'n_live_tup', 'pg_size_pretty(pg_relation_size(relid))' ] ],
	defaultSort: [ 'c.relname' ]
} );

export const ViewDatabaseTablesSearchMiddleware = stripSearchParams< z.infer< typeof ViewDatabaseTablesSearchSchema > >( {
	...defaultInquireSearchOptions,
	sortOrder: [ defaultInquireSortOrder ],
	sortBy: [ 'c.relname' ],
	filters: { Schema: '', TableName: '' }
} );

// #endregion

// #region WebpagesWidgetsAndTemplates

export const WebpagesWidgetsAndTemplatesSearchSchema = inquireSearchSchema( {
	defaultFilters: { designMode: '', template: '', filter: '', uiType: '' },
	sortColumns: [ [ 'ViewName', 'UIType', 'Description' ] ],
	defaultSort: [ 'ViewName' ]
} );

export const WebpagesWidgetsAndTemplatesSearchMiddleware = stripSearchParams< z.infer< typeof WebpagesWidgetsAndTemplatesSearchSchema > >( {
	...defaultInquireSearchOptions,
	sortOrder: [ defaultInquireSortOrder ],
	sortBy: [ 'ViewName' ],
	filters: { designMode: '', template: '', filter: '', uiType: '' }
} );

// #endregion

// #region SCMObjectTypes

export const SCMObjectTypesSearchSchema = inquireSearchSchema( {
	sortColumns: [ [ 'Description' ] ],
	defaultSort: [ 'Description' ]
} );

// #endregion