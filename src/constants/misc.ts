import type { ENV, PageSize, SortOrder } from '#/types/misc';

export const defaultInquireSortOrder: SortOrder = 'ASC';

export const defaultInquireSearchOptions: {
	pageSize: PageSize;
	page: number;
} = {
	pageSize: 20,
	page: 1
};

export const QuickLinks = [
	{ text: 'Tasks', link: 'Tasks' },
	{ text: 'Projects History', link: 'ProjectsHistory' },
	{ text: 'Webpages / Widgets / Templates', link: 'WebpagesWidgetsTemplates' },
	{ text: 'Methods', link: 'Methods' },
	{ text: 'REST APIs', link: 'RESTAPIs' },
	{ text: 'App Static Files', link: 'AppStaticFiles' },
	{ text: 'Web Static Files', link: 'WebStaticFiles' },
	{ text: 'Configurations', link: 'Configurations' },
	{ text: 'Batch Jobs', link: 'BatchJobs' },
	{ text: 'Connection Manager', link: 'ConnectionManager' },
	'Export To Xml',
	'Import Applications',
	'Export Applications',
	'Move IDE Project To IDEv2',
	'Build All'
];

export const environments: ENV[] = [ 'DV', 'QA', 'PD' ];

export const menuSections = [
	'Applications',
	'Design',
	'Project Management',
	'Diagnostics',
	'Setup',
	'Tools',
	'Security',
	'Help',
	'JDE',
	'Versions'
];

export const menuLinks: Record< string, ( string | { text: string; link: string; betaFeature?: boolean } )[] > = {
	'Applications': [
		{ text: 'Home', link: 'Home' },
		{ text: 'Applications', link: 'Applications' },
		{ text: 'Application Settings', link: 'ApplicationSettings' },
		'Open App',
		'Open Suite',
		'Copy App Url',
		'Classic IDE'
	],
	'Design': [
		{ text: 'Business Processes', link: 'BusinessProcesses' },
		{ text: 'Datasources', link: 'Datasources' },
		{ text: 'No Code Pages', link: 'NCPages' },
		{ text: 'BP Categories', link: 'BusinessProcessCategoryList' },
		{ text: 'Webpages / Widgets / Templates', link: 'WebpagesWidgetsTemplates' },
		{ text: 'Methods', link: 'Methods' },
		{ text: 'REST APIs', link: 'RESTAPIs' },
		{ text: 'App Static Files', link: 'AppStaticFiles' },
		{ text: 'Web Static Files', link: 'WebStaticFiles' },
		{ text: 'Batch Jobs', link: 'BatchJobs' },
		{ text: 'Name Value Collections', link: 'NameValueCollections' }
	],
	'Project Management': [
		{ text: 'Projects', link: 'Projects' },
		'Add New Job',
		'Add New Task',
		{ text: 'Jobs', link: 'Jobs' },
		{ text: 'Tasks', link: 'Tasks' },
		{ text: 'Projects History', link: 'ProjectsHistory' },
		'Move IDE Project To IDE v2'
	],
	'Diagnostics': [
		{ text: 'Alarms', link: 'Alarms' },
		{ text: 'Logs', link: 'Logs' },
		{ text: 'ECC SM Logs', link: 'ECCSMLogs' },
		{ text: 'EES SM Logs', link: 'EESSMLogs' },
		{ text: 'BatchJob Dashboard', link: 'BatchJobDashboard' },
		{ text: 'Audit Data', link: 'AuditSearch' }
	],
	'Setup': [
		{ text: 'Configurations', link: 'Configurations' },
		{ text: 'Menus', link: 'Menus' },
		{ text: 'Menu Items', link: 'MenuItems' },
		{ text: 'Change Defaults', link: 'ChangeDefaults' },
		{ text: 'Database Maintenance', link: 'DatabaseMaintenance' },
		{ text: 'Tenant Settings', link: 'TenantSettings' },
		{ text: 'Application URLs', link: 'ApplicationURLs' },
		{ text: 'Tenant URL', link: 'TenantURL' },
		{ text: 'Connection Manager', link: 'ConnectionManager' },
		{ text: 'EASYCloud Connector (ECC)', link: 'EASYCloudConnector' },
		{ text: 'Language Configuration', link: 'LanguageConfiguration' },
		{ text: 'Work With Languages', link: 'Languages' },
		{ text: 'Work With Translations', link: 'Translations' },
		{ text: 'Work With Translation Patterns', link: 'TranslationPatterns' },
		{ text: 'Preset Date Times', link: 'NamedTimeZonesAndFormats' }
	],
	'Tools': [
		{ text: 'Export To Xml', link: 'ExportFromXml' },
		{ text: 'EP Source Comparator', link: 'EPSourceComparator' },
		{ text: 'Process Lookup', link: 'ProcessLookup' },
		{ text: 'View Database Tables', link: 'ViewDatabaseTables' },
		{ text: 'Read/Update Database Records', link: 'ReadUpdateDatabaseRecords' }
	],
	'Security': [
		{ text: 'Manage Users', link: 'ManageUsers' },
		{ text: 'Manage Authorizations', link: 'ManageAuthorizations' },
		{ text: 'Manage Roles', link: 'ManageRoles' },
		{ text: 'Security Login Process', link: '.' },
		{ text: 'Application Login Process', link: '.' },
		{ text: 'User Groups', link: 'UserGroups' },
		{ text: 'Change Password', link: 'ChangePassword' }
	],
	'Help': [
		{ text: 'User Guides', link: 'https://epdocs.krisesystems.com/Page/Home' },
		{ text: 'Forum', link: 'https://forum.krisesystems.com' },
		'Library',
		'Roadmap',
		'Request a Feature / Library Object / Report a Bug'
	],
	'JDE': [
		{ text: 'Orchestrations', link: 'Orchestrations' },
		{ text: 'UDC', link: 'UDC' },
		{ text: 'Data Dictionary', link: 'DataDictionary' },
		{ text: 'Currency', link: 'Currency' },
		{ text: 'JDE Batch Jobs', link: 'JDEBatchJobs' }
	],
	'Versions': [
		'IDEv2 Revision #: 1404',
		'Classic IDE Revision #: 3330',
		'RunTime Revision #: 2229'
	]
}