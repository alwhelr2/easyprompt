import { defaultInquireSearchOptions, defaultInquireSortOrder } from '#/constants/misc';
import type { ENV, SortOrder } from '#/types/misc';
import * as z from 'zod';

export const envTenantAppSchema = z.string().transform( ( val, ctx ) => {
	const match = val.match( /\/(IDEv2\/)?(?<env>(DV|QA|PD))\/(?<tenant>\w+)_(?<app>\w+)\// );
	if ( !match?.groups ) {
		ctx.issues.push( {
			code: 'custom',
			message: 'Invalid!',
			input: val
		} );
		return z.NEVER;
	}
	return match.groups as { env: ENV; tenant: string; app: string };
} );

export const EnvironmentsSchema = z.object( {
	env: z.enum( [ 'DV', 'QA', 'PD' ] )
} );

export const TenantAppSchema = z.object( {
	tenant_app: z.string()
	.regex( /^[a-zA-Z0-9]+_[a-zA-Z0-9]+$/, 'Invalid GUID!' )
} )

export const EnvironmentTenantApplication =
	TenantAppSchema
		.and( EnvironmentsSchema )
		.transform( ( { env, tenant_app } ) => {
			const [ tenant, app ] = tenant_app.split( '_' );
			return { env, tenant, app };
		} );

export type SortEntry< C extends readonly string[] > = {
	by: C[ number ];
	order: SortOrder;
};

type SortColumns = readonly ( readonly string[] )[];

type SortBy< C extends SortColumns > = {
    [ K in keyof C ]: C[ K ][ number ];
};

export const inquireSearchSchema = <
    const C extends SortColumns = readonly []
>( {
    defaultFilters,
    sortColumns,
    defaultSort,
    defaultSortOrder,
    getAll
}: {
    defaultFilters?: Record< string, any >;
    sortColumns?: C;
    defaultSort?: {
        [ K in keyof C ]?: C[ K ][ number ];
    };
    defaultSortOrder?: ( 'ASC' | 'DESC' )[];
    getAll?: boolean;
} ) => {

    const sortByFields = sortColumns?.map( ( columns, index ) => {
        const field = z.enum(
            columns as unknown as readonly [ string, ...string[] ]
        );

        return defaultSort?.[ index ]
            ? field.default( defaultSort[ index ]! )
            : field.optional();
    } ) ?? [];

        const sortBySchema = ( z.tuple(
        sortByFields as unknown as [ z.ZodType, ...z.ZodType[] ]
    ) as unknown as z.ZodType< SortBy< C >, unknown > ).prefault( [] );

    const sortOrderDefault = Array.from(
        { length: sortColumns?.length ?? 1 },
        ( _, index ) => {
            if ( Array.isArray( defaultSortOrder ) ) {
                return defaultSortOrder[ index ] ?? defaultInquireSortOrder;
            }

            return defaultSortOrder ?? defaultInquireSortOrder;
        }
    );

    const sortOrderField = z.array( z.enum( [ 'ASC', 'DESC' ] ) )
        .default( sortOrderDefault );

    return z.object( {
        page: z.number().default( defaultInquireSearchOptions.page ),
        sortBy: sortBySchema,
        sortOrder: sortOrderField,
        pageSize: getAll
            ? z.union( [ z.literal( 10 ), z.literal( 20 ), z.literal( 50 ), z.literal( 100 ) ] ).optional()
            : z.union( [ z.literal( 10 ), z.literal( 20 ), z.literal( 50 ), z.literal( 100 ) ] )
                .default( defaultInquireSearchOptions.pageSize ),
        filters: z.record( z.string(), z.any() ).default( defaultFilters ?? {} )
    } ).prefault( {} );

};


// export const inquireSearchSchema = < const C extends readonly string[] = readonly[] >( {
// 	defaultFilters,
// 	sortColumns,
// 	defaultSort,
// 	defaultSortOrder,
// 	getAll
// }: {
// 	defaultFilters?: Record< string, any >;
// 	sortColumns?: C;
// 	defaultSort?: C[ number ];
// 	defaultSortOrder?: 'ASC' | 'DESC';
// 	getAll?: boolean;
// } ) => {

// 	const sortBy = (
// 		sortColumns?.length ? z.enum( sortColumns as unknown as readonly [ string, ...string[] ] ) : z.never()
// 	) as z.ZodType< C[ number ] >;

// 	const sortByField = defaultSort
// 		? ( sortBy as any ).default( defaultSort ) as z.ZodDefault< z.ZodType< C[ number ] > >
// 		: sortBy.optional();

// 	return z.object( {
// 		page: z.number().default( defaultInquireSearchOptions.page ),
// 		sortBy: sortByField,
// 		sortOrder: z.enum( [ 'ASC', 'DESC' ] ).default( defaultSortOrder ?? defaultInquireSearchOptions.sortOrder ),
// 		pageSize: getAll
// 			? z.union( [ z.literal( 10 ), z.literal( 20 ), z.literal( 50 ), z.literal( 100 ) ] ).optional()
// 			: z
// 					.union( [ z.literal( 10 ), z.literal( 20 ), z.literal( 50 ), z.literal( 100 ) ] )
// 					.default( defaultInquireSearchOptions.pageSize ),
// 		filters: z.record( z.string(), z.any() ).default( defaultFilters ?? {} )
// 	} )
// 	.prefault( {} );

// };

export const prefixIdSchema = ( { prefix }: { prefix: string } ) =>
	z.string().regex( new RegExp( `^${prefix}-\\d{8}$` ) );

export const searchParamsSchema = z.record( z.string(), z.any() );

export const createIdSchema = ( prefix: string ) => {
    if ( !/^[A-Z0-9]{3}$/.test( prefix ) )
		throw new Error( 'Prefix must be exactly 3 alphanumeric characters' );

	return z.string().regex(
		new RegExp( `^${prefix}-\\d{9}$` ),
		`Invalid ID format. Expected ${ prefix }-#########`
	);
};

export const createUniqueIdArraySchema = ( prefix: string ) =>
	z.array( createIdSchema( prefix ) ).refine(
		( ids ) => new Set( ids ).size === ids.length,
		{ message: 'IDs must be unique' }
	);