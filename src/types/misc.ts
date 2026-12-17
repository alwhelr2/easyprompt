import type { envTenantAppSchema, inquireSearchSchema } from '#/schemas/misc';
import * as z from 'zod';

export type SortOrder = 'ASC' | 'DESC';
export type PageSize = 10 | 20 | 50 | 100;

export type PaginationState = {
	pageIndex: number;
	pageSize: number;
};

export type Paging = {
	currentPage: number;
	totalPages: number;
	hasMore: boolean;
	totalRecords: number;
};

export type ENV = 'DV' | 'QA' | 'PD';

export type EnvTenantApp< T extends object = {} > = z.output< typeof envTenantAppSchema > & T;

export type SCM_Status = {
	checkoutBy: string | null;
	currentPath: string | null;
	projectId: string | null;
	projectName: string | null;
};

export type Optional< T, K extends keyof T > = Omit< T, K > & Partial< Pick< T, K > >;

export type InquireSearch = z.infer< ReturnType< typeof inquireSearchSchema > >;

type Success< T > = {
	data: T;
	error: null;
};

type Failure< E > = {
	data: null;
	error: E;
};

export type Result< T, E = Error > = Success< T > | Failure< E >;

export type RowData = Record< string, any >;

export enum CheckersPieceType {
	Empty = 0,
	Red = 1,
	Black = 2
};

export type CheckersPiece = {
	type: CheckersPieceType;
	king: boolean;
};

export type CheckersPosition = {
	rowIndex: number;
	colIndex: number;
};