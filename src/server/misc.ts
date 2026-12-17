import { prisma } from '#/db';
import type { ModelNames, PaginationOptions, Paging } from '#/types/paging';
import type { EnvTenantApp } from '#/types/misc';

export const paginate = async < ModelName extends ModelNames, T >( {
	page,
	pageSize,
	modelName,
	where,
	orderBy,
	env,
	app,
	tenant,
	schema
}: EnvTenantApp< PaginationOptions< ModelName > & { schema?: string } > ): Promise< {
	items: T[];
	paging: Paging;
} > => {
	const dbSchema = `EP_Platform_${ env }.${ tenant }_${ app }_${ schema }`;
	const db = prisma( dbSchema )[ modelName as any ] as any;

	if ( !page || !pageSize || page < 1 || pageSize < 0 ) {
		const items = await db.findMany( {
			where,
			orderBy
		} );
		return {
			items,
			paging: {
				currentPage: 1,
				totalPages: 1,
				hasMore: false,
				// fetchedRecords: items.length,
				totalRecords: items.length
			}
		};
	}

	const skip = ( page - 1 ) * pageSize;
	const totalCount: number = await db.count( { where } );
	const totalPages = Math.ceil( totalCount / pageSize );
	const items = await db.findMany( {
		where,
		orderBy,
		skip,
		take: pageSize
	} );
	const totalRecords: number = await db.count( {
		where
	} );

	return {
		items,
		paging: {
			currentPage: page,
			totalPages,
			hasMore: page < totalPages,
			// fetchedRecords: items.length,
			totalRecords
		}
	};
};