import type { Prisma } from '#/generated/prisma/client';

export type Paging = {
	currentPage: number;
	totalPages: number;
	hasMore: boolean;
	// fetchedRecords: number;
	totalRecords: number;
};

export type ModelNames = ( typeof Prisma.ModelName )[ keyof typeof Prisma.ModelName ];

type PrismaOperations< ModelName extends ModelNames > =
	Prisma.TypeMap[ 'model' ][ ModelName ][ 'operations' ];

type PrismaFindManyArgs< ModelName extends ModelNames > =
	PrismaOperations< ModelName >[ 'findMany' ][ 'args' ];

export type PaginationOptions< ModelName extends ModelNames > = {
	modelName: ModelName;
	where?: PrismaFindManyArgs< ModelName >[ 'where' ];
	orderBy?: PrismaFindManyArgs< ModelName >[ 'orderBy' ];
	// include?: PrismaFindManyArgs< ModelName >[ 'include' ];
	page?: number;
	pageSize?: number;
};