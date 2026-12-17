import type { ReactNode, Ref } from 'react';

type Sortable = {
	sortable: true;
	sortColumn: string;
} | {
	sortable?: false;
};

export type FieldColumn< T, K extends Extract< keyof T, string > > = {
    field: K;
    id?: string;
    header?: string | null;
    render?: ( row: T, index: number, totalRows: number, handle?: Ref< SVGSVGElement | null > ) => React.ReactNode;
	cellClassName?: string | ( ( data: T ) => ReactNode );
 	headerClassName?: string | ( ( data: T ) => ReactNode );
} & Sortable;

export type CustomColumn< T > = {
    field?: undefined;
    id: string;
    header?: string | null;
    render?: ( row: T, index: number, totalRows: number, handle?: Ref< SVGSVGElement | null > ) => React.ReactNode;
	cellClassName?: string | ( ( data: T ) => ReactNode );
 	headerClassName?: string | ( ( data: T ) => ReactNode );
} & Sortable;

export type TableColumn< T > = {
    [ K in Extract< keyof T, string > ]: FieldColumn< T, K >
}[ Extract< keyof T, string > ] | CustomColumn< T >;