import { Prisma, PrismaClient } from '#/generated/prisma/client';

type Falsy = null | undefined | false | '';

/** Safely bracket-quote identifiers: [Env].[Schema].[Table] */
export const tbl = ( ...parts: string[] ) =>
	Prisma.raw( parts.map( p => `[${ p.replace( /]/g, ']]' ) }]` ).join( '.' ) );

/** (col1 LIKE %term% OR col2 LIKE %term% ...) or nothing if term is empty */
export const containsAny = ( columns: Prisma.Sql[], term?: string | null ) =>
	term
		? Prisma.sql`(${ Prisma.join(
			columns.map( c => Prisma.sql`${ c } LIKE CONCAT('%', ${ term }, '%')` ),
			' OR '
		) })`
		: null;

/** Joins conditions with AND, dropping empty ones. Returns Prisma.empty if none. */
export const where = ( ...conditions: ( Prisma.Sql | Falsy )[] ) => {
	const active = conditions.filter( ( c ): c is Prisma.Sql => !!c );
	return active.length
		? Prisma.sql`WHERE ${ Prisma.join( active.map( c => Prisma.sql`(${ c })` ), ' AND ' ) }`
		: Prisma.empty;
};

/** Whitelist-based ORDER BY so sortBy/sortOrder never hit Prisma.raw unchecked */
export const orderBy = (
	sortBy: string | undefined,
	sortOrder: string | undefined,
	allowed: Record<string, string>, // requested key -> real column expression
	fallback: string
) => {
	const col = ( sortBy && allowed[ sortBy ] ) || fallback;
	const dir = sortOrder?.toLowerCase() === 'desc' ? 'DESC' : 'ASC';
	return Prisma.raw( `${ col } ${ dir }` );
};

export interface PaginateArgs {
	select: Prisma.Sql;
	from: Prisma.Sql;
	where?: Prisma.Sql;
	orderBy: Prisma.Sql;
	page?: number;
	pageSize?: number;
}

export async function paginate< T >(
	client: Pick< PrismaClient, '$transaction' | '$queryRaw' >,
	{ select, from, where = Prisma.empty, orderBy, page = 1, pageSize }: PaginateArgs
) {
	const skip = pageSize ? ( page - 1 ) * pageSize : 0;
	const window = pageSize
		? Prisma.sql`OFFSET ${ skip } ROWS FETCH NEXT ${ pageSize } ROWS ONLY`
		: Prisma.empty;

	const [ items, [ { count } ] ] = await client.$transaction( [
		client.$queryRaw< T[] >`
			SELECT ${ select }
			FROM ${ from }
			${ where }
			ORDER BY ${ orderBy }
			${ window }
		`,
		client.$queryRaw< { count: bigint }[] >`
			SELECT COUNT(*) AS count
			FROM ${ from }
			${ where }
		`
	] );

	const totalRecords = Number( count );
	const totalPages = pageSize ? Math.ceil( totalRecords / pageSize ) : 1;

	return {
		items,
		paging: { currentPage: page, totalPages, hasMore: page < totalPages, totalRecords }
	};
}