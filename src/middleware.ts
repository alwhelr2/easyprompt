import { createMiddleware } from '@tanstack/react-start';
import { getRequest } from '@tanstack/react-start/server';
import { envTenantAppSchema } from './schemas/misc';

export const envTenantAppMiddleware = createMiddleware( { type: 'function' } ).server(
	async ( { next } ) => {
		const request = getRequest();
		const refererUrl = request.headers.get( 'referer' );
		const envTenantApp = envTenantAppSchema.parse( refererUrl?.includes( 'easyprocess.adrianwheeler.dev' ) ? refererUrl : request.url );
		// const envTenantApp = envTenantAppSchema.parse( refererUrl ?? request.url );
		const { env, tenant, app } = envTenantApp;
		const ConnectionInstanceToPath: Record< string, string > = {
			'Application': `EP_Platform_${ env }`
		};
		return next( { context: {
			...envTenantApp,
			IDEEnv: `EP_Platform_IDE`,
			AppEnv: `EP_Platform_${ env }`,
			AppPath: `EP_Platform_${ env }.${ tenant }_${ app }`,
			App_BaseSchema: `${ tenant }_${ app }_Base`,
			App_DataSchema: `${ tenant }_${ app }_Data`,
			App_SystemSchema: `${ tenant }_${ app }_System`,
			App_BasePath: `EP_Platform_${ env }.${ tenant }_${ app }_Base`,
			App_DataPath: `EP_Platform_${ env }.${ tenant }_${ app }_Data`,
			App_SystemPath: `EP_Platform_${ env }.${ tenant }_${ app }_System`,
			Security_BaseSchema: `${ tenant }_Security_Base`,
			Connector_SystemSchema: `${ tenant }_Connector_System`,
			Security_BasePath: `EP_Platform_${ env }.${ tenant }_Security_Base`,
			Connector_SystemPath: `EP_Platform_${ env }.${ tenant }_Connector_System`,
			System_IDE_BaseSchema: `System_IDE_Base`,
			System_IDE_SystemSchema: `System_IDE_System`,
			IDE_App_BasePath: `EP_Platform_IDE.${ tenant }_${ app }_Base`,
			IDE_App_SystemPath: `EP_Platform_IDE.${ tenant }_${ app }_System`,
			ServerType: 'MS',
			ConnectionInstanceToPath
			// IDE_System_IDE_SystemSchema: `IDE_System_IDE_System`,
			// IDE_System_IDE_BaseSchema: `IDE_System_IDE_Base`
			// IDE_App_SystemSchema: `IDE_${ tenant }_${ app }_System`,
			// IDE_App_BaseSchema: `IDE_${ tenant }_${ app }_Base`,
		} } );
	}
);