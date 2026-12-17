export type AccessLevelType = 'User' | 'Authorization' | 'Role' | 'ObjectList' | 'Object';

// 'RunTime' comes from the DB tables; design-time values come from the DTAccessLevel JSON.
export type RoleType = 'RunTime' | 'DesignTimeMVC' | 'DesignTimeClassic' | ( string & {} );

export interface AccessLevelUser {
	Exists: boolean;
	Id: string;
	Description: string | null;   // null when Exists is false
	RoleType: RoleType | null;
}

export interface AccessLevelAuthType {
	Exists: boolean;
	Name: string;
	Description: string | null;
	IsDefault: string | null;
	RoleType: RoleType | null;
}

export interface AccessLevelRole {
	Exists: boolean;
	Name: string;
	Description: string | null;
	RoleType: RoleType | null;
}

export interface AccessLevelObjectList {
	Exists: boolean;
	Name: string;
	Description: string | null;
	ListType: string | null;      // ual."SubType"; null when Exists is false
	RoleType: RoleType | null;
}

export interface AccessLevelObject {
	Type: string | null;          // ObjectList type, e.g. '[View]', '[BPRequests]'
	Id: string;
	Name: string;                 // "Id (Name)" when the display name differs from the Id
	RoleType: RoleType | null;
}

export interface AccessLevelRow {
	Type: AccessLevelType;
	Id: string;
	Name: string;
	Description: string | null;
	IsDefault: string | null;            // only set for 'Authorization' rows
	SubType: string | null;              // '' for User/Authorization/Role rows
	SubTypeDescription: string | null;
	RoleType: RoleType | null;
	Users: AccessLevelUser[];
	AuthTypes: AccessLevelAuthType[];
	Roles: AccessLevelRole[];
	ObjectLists: AccessLevelObjectList[];
	Objects: AccessLevelObject[];
}