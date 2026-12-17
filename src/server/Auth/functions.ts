import { createServerFn } from '@tanstack/react-start';
import { useAppSession } from './session';
import type { EnvTenantApp, InquireSearch } from '#/types/misc';
import { envTenantAppMiddleware } from '#/middleware';
import { prisma } from '#/db';
import { createGoogleAuthorizationURL, generateRandomString, verifyPassword } from '#/utilities/auth';
import { Prisma, type EPUsers, type NameValueCollection, type ScmObjectType, type Security_Authorization_Roles, type Security_Authorizations, type Security_ObjectList, type Security_ObjectListName, type Security_Role_ObjectList, type Security_Roles } from '#/generated/prisma/client';
import { ManageUsersSearchSchema } from '#/misc/routeSearches';
import { redirect } from '@tanstack/react-router';
import { saveGoogleOAuthTransaction, type GoogleOAuthTransaction } from './oauth-session';
import type { AccessLevelRow } from './types';

export const loginFn = createServerFn( { method: 'POST' } )
	.middleware( [ envTenantAppMiddleware ] )
	.validator( ( data: { sessionType: EnvTenantApp; username: string; password: string } ) => data )
	.handler( async ( { data: {
		username: userId,
		password,
		sessionType
	}, context: {
		Security_BasePath
	} } ) => {

		const user = await prisma( Security_BasePath ).ePUsers.findUnique( {
			where: { userId },
			select: {
				currentLoginTime: true,
				email: true,
				firstName: true,
				lastName: true,
				userId: true,
				userAuthorizationType: true,
				userPassword: true
			}
		} );
		if ( !user ) throw new Error( 'Invalid credentials!' );
		// if ( !User ) return { error: 'Invalid credentials!', success: false };
		const { userPassword, ...User } = user;
		const passwordMatches = verifyPassword( password, userPassword ?? '' );
		if ( !passwordMatches ) throw new Error( 'Invalid credentials!' );
		// if ( !User ) return { error: 'Invalid credentials!', success: false };

		const session = await useAppSession( sessionType );
		session.User = User;
		await session.save();
		return { User };

	} );

export const googleLoginFn = createServerFn( { method: 'POST' } )
	.middleware( [ envTenantAppMiddleware ] )
	.handler( async ( {
		context: {
			app, env, tenant
		}
	} ) => {

		const state = generateRandomString();
		const codeVerifier = generateRandomString( 64 );
		const nonce = generateRandomString();

		const transaction: GoogleOAuthTransaction = {
			state,
			codeVerifier,
			nonce,
			sessionType: { env, tenant, app },
			redirectUri: process.env.GOOGLE_REDIRECT_URI!,
			returnTo: `https://easyprocess.adrianwheeler.dev/IDEv2/${ env }/${ tenant }_${ app }/Page/Home`,
			createdAt: Date.now()
		};

		await saveGoogleOAuthTransaction( transaction );

		const url = createGoogleAuthorizationURL( transaction );

		throw redirect( { href: url.toString() } );

	} );

export const getCurrentUserFn = createServerFn()
	.validator( ( data: EnvTenantApp ) => data )
	.handler( async ( { data } ) => {

		try {

			const { User } = await useAppSession( data );
			if ( !User ) return null;
			return User;

		} catch ( error ) {

			console.log( 'Error retrieving session!', error );

		}

	} );

export const logoutFn = createServerFn( { method: 'POST' } )
	.validator( ( data: EnvTenantApp ) => data )
	.handler( async ( { data } ) => {

		const session = await useAppSession( data );
		session.destroy();
		return data;

	} );

export const getUsers = createServerFn()
	.middleware( [ envTenantAppMiddleware ] )
	.validator( ManageUsersSearchSchema )
	.handler( async ( { context: {
		Security_BasePath,
		Security_BaseSchema,
		App_BaseSchema,
		AppEnv
	}, data: {
		filters,
		page,
		sortBy: [ sortBy ],
		sortOrder: [ sortOrder ]
	} } ) => {

		const pageSize = 50;
		const skip = ( page - 1 ) * pageSize;
		const orderBy = sortBy
			? ( sortOrder === 'DESC'
				? Prisma.sql`ORDER BY ${ Prisma.raw( sortBy ) } DESC`
				: Prisma.sql`ORDER BY ${ Prisma.raw( sortBy ) } ASC` )
			: Prisma.sql`ORDER BY 1`;
		
		const [ users, [ { count } ] ] = await prisma( Security_BasePath ).$transaction( [
			prisma( Security_BasePath ).$queryRaw< Partial< EPUsers & { authorizationType: string; } >[] >`
				SELECT
					*
				FROM (
					SELECT
						users.UserId AS userId,
						users.Email AS email,
						users.FirstName AS firstName,
						users.LastName AS lastName,
						users.IdentityProvider AS identityProvider,
						COALESCE(auth.AuthorizationType, '') AS authorizationType,
						CASE 
							WHEN users.SetupComplete = 'False' THEN 'True'
							ELSE 'False'
						END AS setupComplete
					FROM
						[${ Prisma.raw( AppEnv ) }].[${ Prisma.raw( Security_BaseSchema ) }].EPUsers AS users
						LEFT JOIN
						[${ Prisma.raw( AppEnv ) }].[${ Prisma.raw( App_BaseSchema ) }].Security_User_Authorization AS auth
						ON users.UserId = auth.UserId
				) users
				WHERE
					( ${ filters.filter } = '' OR users.userId LIKE CONCAT('%', ${ filters.filter }, '%') OR users.email LIKE CONCAT('%', ${ filters.filter }, '%') OR users.firstName LIKE CONCAT('%', ${ filters.filter }, '%') OR users.lastName LIKE CONCAT('%', ${ filters.filter }, '%') ) AND
					( ${ filters.auth } = '' OR users.authorizationType LIKE CONCAT('%', ${ filters.auth }, '%') ) AND
					( ${ filters.identityProvider } = '' OR users.identityProvider = ${ filters.identityProvider } ) AND
					(
						CASE ${ filters.hasAuth }
							WHEN 'Yes' THEN CASE WHEN users.authorizationType != '' THEN 1 ELSE 0 END
							WHEN 'No' THEN CASE WHEN users.authorizationType != '' THEN 0 ELSE 1 END
							ELSE 1
						END = 1
					)
				${ orderBy }

				LIMIT
					${ pageSize }

				OFFSET
					${ skip }
			`,
			prisma( Security_BasePath ).$queryRaw< {
				count: bigint;
			}[] >`
				SELECT
					COUNT(*) AS count

				FROM
					[${ Prisma.raw( AppEnv ) }].[${ Prisma.raw( Security_BaseSchema ) }].EPUsers AS users
					LEFT JOIN
					[${ Prisma.raw( AppEnv ) }].[${ Prisma.raw( App_BaseSchema ) }].Security_User_Authorization AS auth
					ON users.UserId = auth.UserId

				WHERE
					( ${ filters.filter } = '' OR users.UserId LIKE CONCAT('%', ${ filters.filter }, '%') OR users.Email LIKE CONCAT('%', ${ filters.filter }, '%') OR users.FirstName LIKE CONCAT('%', ${ filters.filter }, '%') OR users.LastName LIKE CONCAT('%', ${ filters.filter }, '%') ) AND
					( ${ filters.auth } = '' OR auth.AuthorizationType LIKE CONCAT('%', ${ filters.auth }, '%') ) AND
					( ${ filters.identityProvider } = '' OR users.IdentityProvider = ${ filters.identityProvider } ) AND
					(
						CASE ${ filters.hasAuth }
							WHEN 'Yes' THEN CASE WHEN auth.AuthorizationType != '' THEN 1 ELSE 0 END
							WHEN 'No' THEN CASE WHEN auth.AuthorizationType != '' THEN 0 ELSE 1 END
							ELSE 1
						END = 1
					)
				
			`
		] );
		const totalRecords = Number( count );
		const totalPages = pageSize ? Math.ceil( totalRecords / pageSize ) : 1;
		return {
			items: users,
			paging: {
				currentPage: page,
				totalPages,
				hasMore: page < totalPages,
				totalRecords
			}
		};

	} );

// type RoleType = {
// 	roleType: 'DesignTimeClassic' | 'DesignTimeMVC';
// };

// export const getUserAccessByType = createServerFn()
// 	.middleware( [ envTenantAppMiddleware ] )
// 	.validator( ( data: InquireSearch ) => data )
// 	.handler( async ( {
// 		context: {
// 			AppEnv,
// 			App_BaseSchema,
// 			App_SystemSchema,
// 			Security_BaseSchema
// 		},
// 		data: {
// 			filters: {
// 				exclusions,
// 				appArchitecture,
// 				levelType,
// 				excludeRelated,
// 				familyRoleType,
// 				searchText,
// 				roleType,
// 				levelName,
// 				subType,
// 				isDefault
// 			},
// 			sortBy: [ sortBy ],
// 			sortOrder: [ sortOrder ]
// 		}
// 	} ) => {

// 		const [ result ] = await prisma( `EP_Platform_IDE` ).$queryRaw<
// 			{ DTAccessLevels: {
// 				DTAccessLevel: {
// 					IDERoles: ( Security_Roles & RoleType )[];
// 					IDEObjectList: ( Security_ObjectList & RoleType )[];
// 					IDEObjectTypes: Pick< ScmObjectType, 'objectType' | 'description' >[];
// 					IDEAuthorizations: ( Pick< Security_Authorizations, 'authorizationType' | 'description' > & RoleType )[];
// 					IDEObjectListName: ( Security_ObjectListName & RoleType )[];
// 					IDERoleObjectList: ( Security_Role_ObjectList & RoleType )[];
// 					IDEObjectListTypes: NameValueCollection[];
// 					IDEAuthorizationRoles: ( Security_Authorization_Roles & RoleType )[];
// 				}
// 			} }[]
// 		>`
// 			WITH
// 				"IDEAuthorizations" AS (
// 					SELECT "AuthorizationType", "Description", 'DesignTimeClassic' AS "RoleType"
// 					FROM "System_IDE_Base"."Security_Authorizations"

// 					UNION

// 					SELECT "AuthorizationType", "Description", 'DesignTimeMVC' AS "RoleType"
// 					FROM "System_IDENoCode_Base"."Security_Authorizations"
// 				),
// 				"IDERoles" AS (
// 					SELECT "Role", "UserAuthorizationType", "Description", "IsDefault", 'DesignTimeClassic' AS "RoleType"
// 					FROM "System_IDE_Base"."Security_Roles"

// 					UNION

// 					SELECT "Role", "UserAuthorizationType", "Description", "IsDefault", 'DesignTimeMVC' AS "RoleType"
// 					FROM "System_IDENoCode_Base"."Security_Roles"
// 				),
// 				"IDEObjectListName" AS (
// 					SELECT "ObjectList", "Description", "Type", 'DesignTimeClassic' AS "RoleType"
// 					FROM "System_IDE_Base"."Security_ObjectListName"

// 					UNION

// 					SELECT "ObjectList", "Description", "Type", 'DesignTimeMVC' AS "RoleType"
// 					FROM "System_IDENoCode_Base"."Security_ObjectListName"
// 				),
// 				"IDEAuthorizationRoles" AS (
// 					SELECT "AuthorizationType", "Role", "RoleType" AS "ChildRoleType", 'DesignTimeClassic' AS "RoleType"
// 					FROM "System_IDE_Base"."Security_Authorization_Roles"

// 					UNION

// 					SELECT "AuthorizationType", "Role", "RoleType" AS "ChildRoleType", 'DesignTimeMVC' AS "RoleType"
// 					FROM "System_IDENoCode_Base"."Security_Authorization_Roles"
// 				),
// 				"IDERoleObjectList" AS (
// 					SELECT "Role", "ObjectList", 'DesignTimeClassic' AS "RoleType"
// 					FROM "System_IDE_Base"."Security_Role_ObjectList"

// 					UNION

// 					SELECT "Role", "ObjectList", 'DesignTimeMVC' AS "RoleType"
// 					FROM "System_IDENoCode_Base"."Security_Role_ObjectList"
// 				),
// 				"IDEObjectList" AS (
// 					SELECT "ObjectList", "ObjectId", 'DesignTimeClassic' AS "RoleType"
// 					FROM "System_IDE_Base"."Security_ObjectList"

// 					UNION

// 					SELECT "ObjectList", "ObjectId", 'DesignTimeMVC' AS "RoleType"
// 					FROM "System_IDENoCode_Base"."Security_ObjectList"
// 				),
// 				"IDEObjectTypes" AS (
// 					SELECT "ObjectType", "Description"
// 					FROM "System_IDE_System"."SCM_ObjectTypes"
// 				),
// 				"IDEObjectListTypes" AS (
// 					SELECT
// 						"Name",
// 						"NameValue",
// 						"idx",
// 						"NameValueDescription",
// 						"NameValueDescription2",
// 						"Comments"
// 					FROM "System_IDE_Base"."NameValueCollection"
// 					WHERE "Name" = 'ObjectListType'
// 				)

// 			SELECT
// 				jsonb_build_object(
// 					'DTAccessLevel',
// 					jsonb_build_object(
// 						'IDEAuthorizations',
// 						COALESCE(
// 							(
// 								SELECT jsonb_agg(to_jsonb(a))
// 								FROM "IDEAuthorizations" a
// 							),
// 							'[]'::JSONB
// 						),

// 						'IDERoles',
// 						COALESCE(
// 							(
// 								SELECT jsonb_agg(to_jsonb(r))
// 								FROM "IDERoles" r
// 							),
// 							'[]'::JSONB
// 						),

// 						'IDEObjectListName',
// 						COALESCE(
// 							(
// 								SELECT jsonb_agg(to_jsonb(oln))
// 								FROM "IDEObjectListName" oln
// 							),
// 							'[]'::JSONB
// 						),

// 						'IDEAuthorizationRoles',
// 						COALESCE(
// 							(
// 								SELECT jsonb_agg(to_jsonb(ar))
// 								FROM "IDEAuthorizationRoles" ar
// 							),
// 							'[]'::JSONB
// 						),

// 						'IDERoleObjectList',
// 						COALESCE(
// 							(
// 								SELECT jsonb_agg(to_jsonb(rol))
// 								FROM "IDERoleObjectList" rol
// 							),
// 							'[]'::JSONB
// 						),

// 						'IDEObjectList',
// 						COALESCE(
// 							(
// 								SELECT jsonb_agg(to_jsonb(ol))
// 								FROM "IDEObjectList" ol
// 							),
// 							'[]'::JSONB
// 						),

// 						'IDEObjectTypes',
// 						COALESCE(
// 							(
// 								SELECT jsonb_agg(to_jsonb(ot))
// 								FROM "IDEObjectTypes" ot
// 							),
// 							'[]'::JSONB
// 						),

// 						'IDEObjectListTypes',
// 						COALESCE(
// 							(
// 								SELECT jsonb_agg(to_jsonb(olt))
// 								FROM "IDEObjectListTypes" olt
// 							),
// 							'[]'::JSONB
// 						)
// 					)
// 				) AS "DTAccessLevels";
// 		`;
// 		const joinUserAuth = levelType === 'User' ? 'LEFT' : 'RIGHT',
// 			joinUserAuthRole = levelType === 'Authorization' ? 'LEFT' : joinUserAuth,
// 			joinRoleObjList = levelType === 'Role' ? 'LEFT' : joinUserAuthRole;
// 		const [ AccessLevelRow ] = await prisma( AppEnv ).$queryRaw< AccessLevelRow[] >`
// 			WITH
// 			"Input" AS (
// 				SELECT
// 					COALESCE(
// 						${ JSON.stringify( result ) }::JSONB -> 'DTAccessLevel',
// 						'{}'::JSONB
// 					) AS "DTAccessLevel",
// 					COALESCE(
// 						${ JSON.stringify( exclusions ) }::JSONB,
// 						'[]'::JSONB
// 					) AS "Exclusions"
// 			),

// 			"IDEAuthorizations" AS (
// 				SELECT
// 					x."AuthorizationType",
// 					x."Description",
// 					x."IsDefault",
// 					x."RoleType"
// 				FROM "Input" i
// 				CROSS JOIN LATERAL jsonb_to_recordset(
// 					COALESCE(i."DTAccessLevel" -> 'IDEAuthorizations', '[]'::JSONB)
// 				) AS x(
// 					"AuthorizationType" TEXT,
// 					"Description" TEXT,
// 					"IsDefault" TEXT,
// 					"RoleType" TEXT
// 				)

// 				UNION

// 				SELECT
// 					"AuthorizationType"::TEXT,
// 					"Description"::TEXT,
// 					"IsDefault"::TEXT,
// 					'RunTime'::TEXT
// 				FROM "${ Prisma.raw( App_BaseSchema ) }"."Security_Authorizations"
// 			),

// 			"IDERoles" AS (
// 				SELECT
// 					x."Role",
// 					x."Description",
// 					x."RoleType"
// 				FROM "Input" i
// 				CROSS JOIN LATERAL jsonb_to_recordset(
// 					COALESCE(i."DTAccessLevel" -> 'IDERoles', '[]'::JSONB)
// 				) AS x(
// 					"Role" TEXT,
// 					"Description" TEXT,
// 					"RoleType" TEXT
// 				)

// 				UNION

// 				SELECT
// 					"Role"::TEXT,
// 					"Description"::TEXT,
// 					'RunTime'::TEXT
// 				FROM "${ Prisma.raw( App_BaseSchema ) }"."Security_Roles"
// 			),

// 			"IDEObjectListName" AS (
// 				SELECT
// 					x."ObjectList",
// 					x."Description",
// 					x."Type",
// 					x."RoleType"
// 				FROM "Input" i
// 				CROSS JOIN LATERAL jsonb_to_recordset(
// 					COALESCE(i."DTAccessLevel" -> 'IDEObjectListName', '[]'::JSONB)
// 				) AS x(
// 					"ObjectList" TEXT,
// 					"Description" TEXT,
// 					"Type" TEXT,
// 					"RoleType" TEXT
// 				)

// 				UNION

// 				SELECT
// 					"ObjectList"::TEXT,
// 					"Description"::TEXT,
// 					"Type"::TEXT,
// 					'RunTime'::TEXT
// 				FROM "${ Prisma.raw( App_BaseSchema ) }"."Security_ObjectListName"
// 			),

// 			"IDEAuthorizationRoles" AS (
// 				SELECT
// 					x."AuthorizationType",
// 					x."Role",
// 					x."ChildRoleType",
// 					x."RoleType"
// 				FROM "Input" i
// 				CROSS JOIN LATERAL jsonb_to_recordset(
// 					COALESCE(i."DTAccessLevel" -> 'IDEAuthorizationRoles', '[]'::JSONB)
// 				) AS x(
// 					"AuthorizationType" TEXT,
// 					"Role" TEXT,
// 					"ChildRoleType" TEXT,
// 					"RoleType" TEXT
// 				)

// 				UNION

// 				SELECT
// 					"AuthorizationType"::TEXT,
// 					"Role"::TEXT,
// 					"RoleType"::TEXT,
// 					'RunTime'::TEXT
// 				FROM "${ Prisma.raw( App_BaseSchema ) }"."Security_Authorization_Roles"
// 			),

// 			"IDERoleObjectList" AS (
// 				SELECT
// 					x."Role",
// 					x."ObjectList",
// 					x."RoleType"
// 				FROM "Input" i
// 				CROSS JOIN LATERAL jsonb_to_recordset(
// 					COALESCE(i."DTAccessLevel" -> 'IDERoleObjectList', '[]'::JSONB)
// 				) AS x(
// 					"Role" TEXT,
// 					"ObjectList" TEXT,
// 					"RoleType" TEXT
// 				)

// 				UNION

// 				SELECT
// 					"Role"::TEXT,
// 					"ObjectList"::TEXT,
// 					'RunTime'::TEXT
// 				FROM "${ Prisma.raw( App_BaseSchema ) }"."Security_Role_ObjectList"
// 			),

// 			"IDEObjectList" AS (
// 				SELECT
// 					x."ObjectList",
// 					x."ObjectId",
// 					x."RoleType"
// 				FROM "Input" i
// 				CROSS JOIN LATERAL jsonb_to_recordset(
// 					COALESCE(i."DTAccessLevel" -> 'IDEObjectList', '[]'::JSONB)
// 				) AS x(
// 					"ObjectList" TEXT,
// 					"ObjectId" TEXT,
// 					"RoleType" TEXT
// 				)

// 				UNION

// 				SELECT
// 					"ObjectList"::TEXT,
// 					"ObjectId"::TEXT,
// 					'RunTime'::TEXT
// 				FROM "${ Prisma.raw( App_BaseSchema ) }"."Security_ObjectList"
// 			),

// 			"IDEObjectTypes" AS (
// 				SELECT
// 					x."ObjectType",
// 					x."Description"
// 				FROM "Input" i
// 				CROSS JOIN LATERAL jsonb_to_recordset(
// 					COALESCE(i."DTAccessLevel" -> 'IDEObjectTypes', '[]'::JSONB)
// 				) AS x(
// 					"ObjectType" TEXT,
// 					"Description" TEXT
// 				)
// 			),

// 			"IDEObjectListTypes" AS (
// 				SELECT
// 					x."Type",
// 					x."idx",
// 					x."Description",
// 					x."Description2",
// 					x."Comments"
// 				FROM "Input" i
// 				CROSS JOIN LATERAL jsonb_to_recordset(
// 					COALESCE(i."DTAccessLevel" -> 'IDEObjectListTypes', '[]'::JSONB)
// 				) AS x(
// 					"Type" TEXT,
// 					"idx" INTEGER,
// 					"Description" TEXT,
// 					"Description2" TEXT,
// 					"Comments" TEXT
// 				)
// 			),

// 			"Objects" AS (
// 				SELECT
// 					objs."Type",
// 					objs."Id",
// 					objs."Name",
// 					objs."Description",
// 					objs."RoleType",
// 					olt."Description" AS "TypeDescription"
// 				FROM (
// 					SELECT
// 						'ObjectType'::TEXT AS "Type",
// 						"ObjectType" AS "Id",
// 						"ObjectType" AS "Name",
// 						"Description",
// 						'RunTime'::TEXT AS "RoleType"
// 					FROM "IDEObjectTypes"

// 					UNION ALL

// 					SELECT
// 						'MVC_View',
// 						"ViewId"::TEXT,
// 						"ViewName"::TEXT,
// 						"Description"::TEXT,
// 						'RunTime'
// 					FROM "${ Prisma.raw( App_SystemSchema ) }"."MVC_Views"
// 					WHERE ${ appArchitecture } = 'MVC'

// 					UNION ALL

// 					SELECT
// 						'EP_WebPart',
// 						"WebPartId"::TEXT,
// 						"Name"::TEXT,
// 						NULL::TEXT,
// 						'RunTime'
// 					FROM "${ Prisma.raw( App_SystemSchema ) }"."WebParts"
// 					WHERE ${ appArchitecture } = 'Classic'

// 					UNION ALL

// 					SELECT
// 						'EP_REST_Resource_Verb',
// 						btrim("ResourceName") || ',' || btrim("Verb"),
// 						btrim("ResourceName") || ',' || btrim("Verb"),
// 						btrim("Verb") || ' - ' || btrim("ResourceName"),
// 						'RunTime'
// 					FROM "${ Prisma.raw( App_BaseSchema ) }"."REST_Resource_Verbs"

// 					UNION ALL

// 					SELECT
// 						'[BPRequests]',
// 						"ProcessId"::TEXT,
// 						"ProcessId"::TEXT,
// 						"ProcessName"::TEXT,
// 						'RunTime'
// 					FROM "${ Prisma.raw( App_SystemSchema ) }"."BusinessProcess"

// 					UNION ALL

// 					SELECT
// 						'[BPRequests]',
// 						btrim("GridId") || ',' || btrim("ColumnId"),
// 						btrim("GridId") || ',' || btrim("ColumnId"),
// 						CASE
// 							WHEN "ColumnDescription" IS NOT NULL
// 								AND "ColumnDescription" <> ''
// 								THEN "ColumnDescription"
// 							WHEN "ColumnName" IS NOT NULL
// 								AND "ColumnName" <> ''
// 								THEN "ColumnName"
// 							ELSE "ColumnId"
// 						END,
// 						'RunTime'
// 					FROM "${ Prisma.raw( App_SystemSchema ) }"."NoCode_Grid_Columns"
// 				) objs
// 				LEFT JOIN "IDEObjectListTypes" olt
// 					ON objs."Type" = olt."Type"
// 					OR (
// 						olt."Type" = '[View]'
// 						AND objs."Type" IN ('MVC_View', 'EP_WebPart')
// 					)
// 			),

// 			"UserAccessLevel" AS (
// 				SELECT
// 					'User'::TEXT AS "Type",
// 					"UserId"::TEXT AS "Id",
// 					"UserId"::TEXT AS "Name",
// 					btrim(concat(btrim("FirstName"), ' ', btrim("LastName"))) AS "Description",
// 					NULL::TEXT AS "IsDefault",
// 					''::TEXT AS "SubType",
// 					NULL::TEXT AS "SubTypeDescription",
// 					'RunTime'::TEXT AS "RoleType"
// 				FROM "${ Prisma.raw( Security_BaseSchema ) }"."EPUsers"

// 				UNION ALL

// 				SELECT
// 					'Authorization',
// 					"AuthorizationType",
// 					"AuthorizationType",
// 					"Description",
// 					"IsDefault",
// 					'',
// 					NULL,
// 					"RoleType"
// 				FROM "IDEAuthorizations"

// 				UNION ALL

// 				SELECT
// 					'Role',
// 					"Role",
// 					"Role",
// 					"Description",
// 					NULL,
// 					'',
// 					NULL,
// 					"RoleType"
// 				FROM "IDERoles"
// 				WHERE "Role" NOT IN (
// 					'System_Admin',
// 					'CanQAUpgradeDV',
// 					'CanQAUpgradeIDE',
// 					'CanQAUpgradeIDENoCode',
// 					'CanQAUpgradePD',
// 					'CanQAUpgradeQA',
// 					'CanUpgradeDV',
// 					'CanUpgradeIDE',
// 					'CanUpgradeIDENoCode',
// 					'CanUpgradePD',
// 					'CanUpgradeQA'
// 				)

// 				UNION ALL

// 				SELECT
// 					'ObjectList',
// 					oln."ObjectList",
// 					oln."ObjectList",
// 					oln."Description",
// 					NULL,
// 					oln."Type",
// 					olt."Description",
// 					oln."RoleType"
// 				FROM "IDEObjectListName" oln
// 				LEFT JOIN "IDEObjectListTypes" olt
// 					ON oln."Type" = olt."Type"

// 				UNION ALL

// 				SELECT
// 					'Object',
// 					"Id",
// 					"Name",
// 					"Description",
// 					NULL,
// 					"Type",
// 					"TypeDescription",
// 					"RoleType"
// 				FROM "Objects"
// 			),

// 			"Suar" AS (
// 				SELECT
// 					NULL::TEXT AS "UserId",
// 					"AuthorizationType",
// 					"RoleType",
// 					"Role",
// 					"ChildRoleType"
// 				FROM "IDEAuthorizationRoles"

// 				UNION ALL

// 				SELECT
// 					"UserId"::TEXT,
// 					NULL::TEXT,
// 					'RunTime',
// 					"Role"::TEXT,
// 					"RoleType"::TEXT
// 				FROM "${ Prisma.raw( App_BaseSchema ) }"."Security_User_Roles"
// 				WHERE ${ levelType } <> 'Authorization'
// 			),

// 			"Sol" AS (
// 				SELECT
// 					sol."RoleType",
// 					sol."ObjectList",
// 					sol."ObjectId",
// 					soln."RoleType" AS "ChildRoleType",
// 					soln."Type"
// 				FROM "IDEObjectList" sol
// 				LEFT JOIN "IDEObjectListName" soln
// 					ON soln."RoleType" = sol."RoleType"
// 					AND soln."ObjectList" = sol."ObjectList"
// 				WHERE soln."Type" <> 'UserDefined'
// 			),

// 			"AccessLevelHierarchy" AS (
// 				SELECT DISTINCT
// 					CASE ${ levelType }
// 						WHEN 'User' THEN hier."UserId"
// 						WHEN 'Authorization' THEN hier."AuthorizationType"
// 						WHEN 'Role' THEN hier."Role"
// 						WHEN 'ObjectList' THEN hier."ObjectList"
// 						WHEN 'Object' THEN hier."ObjectId"
// 					END AS "LevelTypeName",

// 					CASE ${ levelType }
// 						WHEN 'User' THEN
// 							CASE WHEN hier."UserId" IS NULL THEN NULL ELSE 'RunTime' END
// 						WHEN 'Authorization' THEN hier."AuthRoleType"
// 						WHEN 'Role' THEN hier."RoleType"
// 						WHEN 'ObjectList' THEN hier."ObjListRoleType"
// 						WHEN 'Object' THEN hier."ObjRoleType"
// 					END AS "LevelRoleType",

// 					hier.*
// 				FROM (
// 					SELECT DISTINCT
// 						COALESCE(sua."UserId"::TEXT, suar."UserId") AS "UserId",
// 						COALESCE(sua."AuthorizationType"::TEXT, suar."AuthorizationType") AS "AuthorizationType",
// 						suar."RoleType" AS "AuthRoleType",
// 						COALESCE(suar."Role", sro."Role") AS "Role",
// 						COALESCE(suar."ChildRoleType", sro."RoleType", sol."RoleType") AS "RoleType",
// 						COALESCE(sro."ObjectList", sol."ObjectList") AS "ObjectList",
// 						COALESCE(sol."RoleType", sro."RoleType") AS "ObjListRoleType",
// 						sol."ObjectId",
// 						sol."ChildRoleType" AS "ObjRoleType",
// 						sol."Type" AS "ObjectType"
// 					FROM "${ Prisma.raw( App_BaseSchema ) }"."Security_User_Authorization" sua

// 					${ Prisma.raw( joinUserAuth ) } JOIN (
// 						SELECT *
// 						FROM "Suar"
// 					) suar
// 						ON suar."RoleType" = 'RunTime'
// 						AND (
// 							suar."AuthorizationType" = sua."AuthorizationType"
// 							OR suar."UserId" = sua."UserId"::TEXT
// 						)

// 					${ Prisma.raw( joinUserAuthRole ) } JOIN "IDERoleObjectList" sro
// 						ON sro."RoleType" = suar."ChildRoleType"
// 						AND sro."Role" = suar."Role"

// 					${ Prisma.raw( joinRoleObjList ) } JOIN "Sol" sol
// 						ON sol."RoleType" = sro."RoleType"
// 						AND sol."ObjectList" = sro."ObjectList"

// 					WHERE NOT ${ Prisma.raw( excludeRelated || 'FALSE' ) }
// 				) hier
// 			),

// 			-- The old "HierarchyForLevel" CTE joined UserAccessLevel to the hierarchy and was then
// 			-- probed with EXISTS by (Type, Id, Name, RoleType), which collapses back to the same
// 			-- UserAccessLevel row. A direct semi-join on the hierarchy is equivalent and cheaper.
// 			"FilteredLevels" AS (
// 				SELECT ual.*
// 				FROM "UserAccessLevel" ual
// 				WHERE ual."Name" <> ''
// 					AND (
// 						ual."RoleType" = 'RunTime'
// 						OR ual."Type" IN ('Authorization', 'Role', 'ObjectList')
// 					)
// 					AND (
// 						${ familyRoleType } IN (ual."RoleType", '')
// 						OR EXISTS (
// 							SELECT 1
// 							FROM "AccessLevelHierarchy" alh
// 							WHERE alh."LevelTypeName" = ual."Name"
// 								AND alh."LevelRoleType" = ual."RoleType"
// 								AND alh."AuthRoleType" = ${ familyRoleType }
// 								AND alh."RoleType" = ${ familyRoleType }
// 								AND alh."ObjListRoleType" = ${ familyRoleType }
// 								AND alh."ObjRoleType" = ${ familyRoleType }
// 						)
// 					)
// 					AND ual."Type" = ${ levelType }
// 					AND ${ levelName } IN (ual."Name", '')
// 					AND ${ isDefault } IN (COALESCE(ual."IsDefault", ''), '')
// 					AND (
// 						${ subType } IN (ual."SubType", '')
// 						OR (
// 							${ subType } = '[View]'
// 							AND ual."SubType" IN ('EP_WebPart', 'MVC_View')
// 						)
// 						OR (
// 							${ subType } IN ('NewBPRequests', 'ExistingBPRequests')
// 							AND ual."SubType" = '[BPRequests]'
// 						)
// 					)
// 					AND (
// 						${ searchText } = '' OR (
// 						ual."Name" LIKE ${ searchText }
// 						OR ual."Description" LIKE ${ searchText }
// 					) )
// 					AND (
// 						(
// 							${ roleType } = ''
// 							AND ual."RoleType" <> 'DesignTimeClassic'
// 						)
// 						OR ual."RoleType" = ${ roleType }
// 					)
// 					AND NOT EXISTS (
// 						SELECT 1
// 						FROM "Input" i
// 						CROSS JOIN LATERAL jsonb_array_elements_text(i."Exclusions") e("Id")
// 						WHERE e."Id" = ual."Id"
// 					)
// 			),

// 			-- Only the hierarchy rows that belong to a level we are going to return.
// 			"OutputKeys" AS (
// 				SELECT DISTINCT "Name", "RoleType"
// 				FROM "FilteredLevels"
// 			),

// 			"Hier" AS MATERIALIZED (
// 				SELECT h.*
// 				FROM "AccessLevelHierarchy" h
// 				INNER JOIN "OutputKeys" k
// 					ON k."Name" = h."LevelTypeName"
// 					AND k."RoleType" = h."LevelRoleType"
// 			),

// 			-- Each list is built once for all levels (GROUP BY) instead of once per output row.
// 			-- The inner SELECT DISTINCT shrinks ~27k hierarchy rows to a few hundred before the
// 			-- lookup join, so the join stays cheap even if the planner picks a nested loop.

// 			"UsersAgg" AS (
// 				SELECT
// 					d."LevelTypeName",
// 					d."LevelRoleType",
// 					jsonb_agg(DISTINCT jsonb_build_object(
// 						'Exists', (ual."Name" IS NOT NULL),
// 						'Id', d."UserId",
// 						'Description', ual."Description",
// 						'RoleType', d."AuthRoleType"
// 					)) AS "Users"
// 				FROM (
// 					SELECT DISTINCT "LevelTypeName", "LevelRoleType", "UserId", "AuthRoleType"
// 					FROM "Hier"
// 					WHERE "UserId" IS NOT NULL
// 				) d
// 				LEFT JOIN "UserAccessLevel" ual
// 					ON ual."Type" = 'User'
// 					AND ual."Name" = d."UserId"
// 					AND ual."RoleType" = 'RunTime'
// 				GROUP BY d."LevelTypeName", d."LevelRoleType"
// 			),

// 			"AuthTypesAgg" AS (
// 				SELECT
// 					d."LevelTypeName",
// 					d."LevelRoleType",
// 					jsonb_agg(DISTINCT jsonb_build_object(
// 						'Exists', (ual."Name" IS NOT NULL),
// 						'Name', d."AuthorizationType",
// 						'Description', ual."Description",
// 						'IsDefault', ual."IsDefault",
// 						'RoleType', d."AuthRoleType"
// 					)) AS "AuthTypes"
// 				FROM (
// 					SELECT DISTINCT "LevelTypeName", "LevelRoleType", "AuthorizationType", "AuthRoleType"
// 					FROM "Hier"
// 					WHERE "AuthorizationType" IS NOT NULL
// 				) d
// 				LEFT JOIN "UserAccessLevel" ual
// 					ON ual."Type" = 'Authorization'
// 					AND ual."Name" = d."AuthorizationType"
// 					AND ual."RoleType" = 'RunTime'
// 				GROUP BY d."LevelTypeName", d."LevelRoleType"
// 			),

// 			"RolesAgg" AS (
// 				SELECT
// 					d."LevelTypeName",
// 					d."LevelRoleType",
// 					jsonb_agg(DISTINCT jsonb_build_object(
// 						'Exists', (ual."Name" IS NOT NULL),
// 						'Name', d."Role",
// 						'Description', ual."Description",
// 						'RoleType', d."RoleType"
// 					)) AS "Roles"
// 				FROM (
// 					SELECT DISTINCT "LevelTypeName", "LevelRoleType", "Role", "RoleType"
// 					FROM "Hier"
// 					WHERE "Role" IS NOT NULL
// 				) d
// 				LEFT JOIN "UserAccessLevel" ual
// 					ON ual."Type" = 'Role'
// 					AND ual."Name" = d."Role"
// 					AND ual."RoleType" = d."RoleType"
// 				GROUP BY d."LevelTypeName", d."LevelRoleType"
// 			),

// 			"ObjectListsAgg" AS (
// 				SELECT
// 					d."LevelTypeName",
// 					d."LevelRoleType",
// 					jsonb_agg(DISTINCT jsonb_build_object(
// 						'Exists', (ual."Name" IS NOT NULL),
// 						'Name', d."ObjectList",
// 						'Description', ual."Description",
// 						'ListType', ual."SubType",
// 						'RoleType', d."ObjListRoleType"
// 					)) AS "ObjectLists"
// 				FROM (
// 					SELECT DISTINCT "LevelTypeName", "LevelRoleType", "ObjectList", "ObjListRoleType"
// 					FROM "Hier"
// 					WHERE "ObjectList" IS NOT NULL
// 				) d
// 				LEFT JOIN "UserAccessLevel" ual
// 					ON ual."Type" = 'ObjectList'
// 					AND ual."Name" = d."ObjectList"
// 					AND ual."RoleType" = d."ObjListRoleType"
// 				GROUP BY d."LevelTypeName", d."LevelRoleType"
// 			),

// 			"ObjectsAgg" AS (
// 				SELECT
// 					d."LevelTypeName",
// 					d."LevelRoleType",
// 					jsonb_agg(DISTINCT jsonb_build_object(
// 						'Type', d."ObjectType",
// 						'Id', d."ObjectId",
// 						'Name',
// 							CASE
// 								WHEN ual."Name" IS NOT NULL
// 									AND ual."Name" <> d."ObjectId"
// 									THEN d."ObjectId" || ' (' || btrim(ual."Name") || ')'
// 								ELSE d."ObjectId"
// 							END,
// 						'RoleType', d."ObjRoleType"
// 					)) AS "Objects"
// 				FROM (
// 					SELECT DISTINCT "LevelTypeName", "LevelRoleType", "ObjectType", "ObjectId", "ObjRoleType"
// 					FROM "Hier"
// 					WHERE "ObjectId" IS NOT NULL
// 				) d
// 				LEFT JOIN "UserAccessLevel" ual
// 					ON ual."Type" = 'Object'
// 					AND ual."Id" = d."ObjectId"
// 					AND ual."RoleType" = d."ObjRoleType"
// 				GROUP BY d."LevelTypeName", d."LevelRoleType"
// 			)

// 			SELECT
// 				fl."Type",
// 				fl."Id",
// 				fl."Name",
// 				fl."Description",
// 				fl."IsDefault",
// 				fl."SubType",
// 				fl."SubTypeDescription",
// 				fl."RoleType",
// 				COALESCE(ua."Users",        '[]'::JSONB) AS "Users",
// 				COALESCE(aa."AuthTypes",    '[]'::JSONB) AS "AuthTypes",
// 				COALESCE(ra."Roles",        '[]'::JSONB) AS "Roles",
// 				COALESCE(oa."ObjectLists",  '[]'::JSONB) AS "ObjectLists",
// 				COALESCE(oba."Objects",     '[]'::JSONB) AS "Objects"
// 			FROM "FilteredLevels" fl
// 			LEFT JOIN "UsersAgg" ua
// 				ON ua."LevelTypeName" = fl."Name" AND ua."LevelRoleType" = fl."RoleType"
// 			LEFT JOIN "AuthTypesAgg" aa
// 				ON aa."LevelTypeName" = fl."Name" AND aa."LevelRoleType" = fl."RoleType"
// 			LEFT JOIN "RolesAgg" ra
// 				ON ra."LevelTypeName" = fl."Name" AND ra."LevelRoleType" = fl."RoleType"
// 			LEFT JOIN "ObjectListsAgg" oa
// 				ON oa."LevelTypeName" = fl."Name" AND oa."LevelRoleType" = fl."RoleType"
// 			LEFT JOIN "ObjectsAgg" oba
// 				ON oba."LevelTypeName" = fl."Name" AND oba."LevelRoleType" = fl."RoleType"
// 			ORDER BY
// 				"${ Prisma.raw( sortBy ) }" ${ Prisma.raw( sortOrder ) },
// 				CASE
// 					WHEN fl."RoleType" IN ('DesignTimeMVC', 'DesignTimeClassic')
// 						THEN 1
// 					ELSE 0
// 				END ASC
// 		`;

// 		return AccessLevelRow;

// 	} );

export const SORTABLE_COLUMNS = [
	'Type',
	'Id',
	'Name',
	'Description',
	'IsDefault',
	'SubType',
	'SubTypeDescription',
	'RoleType'
] as const;

export type JsonColumn = 'Users' | 'AuthTypes' | 'Roles' | 'ObjectLists' | 'Objects';

// SQL Server has no native JSON type, so the aggregated lists come back as JSON strings.
export type RawAccessLevelRow = Omit< AccessLevelRow, JsonColumn > & Record< JsonColumn, string | null >;

export const parseJsonList = < T >( value: string | null | undefined ): T =>
	( value ? JSON.parse( value ) : [] ) as T;

export const getUserAccessByType = createServerFn()
	.middleware( [ envTenantAppMiddleware ] )
	.validator( ( data: InquireSearch ) => data )
	.handler( async ( {
		context: {
			AppEnv,
			App_BaseSchema,
			App_SystemSchema,
			Security_BaseSchema
		},
		data: {
			filters: {
				exclusions,
				appArchitecture,
				levelType,
				excludeRelated,
				familyRoleType,
				searchText,
				roleType,
				levelName,
				subType,
				isDefault
			},
			sortBy: [ sortBy ],
			sortOrder: [ sortOrder ]
		}
	} ) => {

		// ---------------------------------------------------------------------
		// 1) Design-time (IDE) data -> a single JSON document
		//    FOR JSON PATH replaces jsonb_agg / to_jsonb / jsonb_build_object.
		//    JSON_QUERY(...) keeps each nested array as JSON instead of an escaped string
		//    (COALESCE alone would turn it into a string and escape it).
		// ---------------------------------------------------------------------
		const [ ideResult ] = await prisma( `EP_Platform_IDE` ).$queryRaw<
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
		const [ rawRow ] = await prisma( AppEnv ).$queryRaw< RawAccessLevelRow[] >`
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

	} );