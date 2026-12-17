import {
	useInfiniteQuery,
	type InfiniteData,
	type UseInfiniteQueryOptions
} from '@tanstack/react-query';
import Button from './Button';
import Table from './Table';
import type { PageSize, Paging, RowData } from '#/types/misc';
import Dropdown from './Dropdown';
import type { Filter } from '#/schemas/controls';
import { useForm } from '@tanstack/react-form';
import Textbox from './Textbox';
import Switch from './Switch';
import RadioButtonList from './RadioButtonList';
import { useNavigate } from '@tanstack/react-router';
import type { TableColumn } from '#/types/table';

type InquireProps<
	T extends RowData,
	TPage = {
		items: T[];
		paging: Paging;
	},
	TPageParam = number
> = {
	queryOptions: UseInfiniteQueryOptions< TPage, Error, InfiniteData< TPage >, any, TPageParam >;
	columns?: TableColumn< T >[];
	sortBy?: readonly string[];
	sortOrder?: ( 'ASC' | 'DESC' )[];
	filterControls?: Filter[];
	includePageSizeDropdown?: boolean;
	filters?: Record< string, any >;
	onFilter?: ( filters: Record< string, any > ) => void;
	pageSize?: number;
	rowsReorderable?: boolean;
	getRowId?: ( data: T ) => string | number;
	onRowReorder?: ( from: number, to: number, draggedRow: T ) => void;
	sortIndex?: number;
};

function Inquire< T extends RowData >( {
	queryOptions,
	columns,
	onFilter,
	pageSize,
	filters,
	getRowId,
	sortBy = [],
	sortOrder = [],
	onRowReorder,
	filterControls = [],
	includePageSizeDropdown = true,
	sortIndex = 0
}: InquireProps< T > ) {

	const form = useForm( {
		defaultValues: filters,
		onSubmit: async ( { value } ) => onFilter?.( value )
	} );
	const { data, isLoading, hasNextPage, fetchNextPage, isFetched, isFetchingNextPage } =
		useInfiniteQuery( queryOptions );
	const records = data?.pages.flatMap( ( { items: records } ) => records ) ?? [];
	const navigate = useNavigate();

	return (
		<div className='flex flex-col overflow-y-hidden p-2'>
			{ ( includePageSizeDropdown || filterControls.length > 0 ) && (
				<form
					className='flex *:m-1 flex-nowrap *:not-first:not-last:basis-100 items-center mb-4'
					onSubmit={ ( e ) => {
						e.preventDefault();
						void form.handleSubmit();
					} }
				>
					{ includePageSizeDropdown && (
						<Dropdown
							title='Page Size'
							onChange={ ( event ) =>
								navigate( {
									to: '.',
									search: ( prev ) => ( { ...prev, pageSize: Number( event.target.value ) as PageSize } )
								} )
							}
							options={ [ 10, 20, 50, 100 ].map( ( num ) => ( {
								label: `${ num } rows per page`,
								value: num
							} ) ) }
							showDefault={ false }
							value={ pageSize }
						/>
					) }
					{ filterControls.map( ( filter ) => {
						return (
							<form.Field
								key={ filter.filterName }
								name={ filter.filterName }
							>
								{ ( field ) => {
									const { type, title = '', filterName, ...rest } = filter;
									const name = filterName.toString();
									switch ( type ) {
										case 'Dropdown':
											return (
												<Dropdown
													{ ...rest }
													onChange={ ( e ) => {
														field.handleChange( e.target.value );
														void form.handleSubmit();
													} }
													value={ field.state.value }
													name={ name }
													title={ title }
												/>
											);
										case 'Textbox':
											return (
												<Textbox
													onChange={ ( e ) => {
														e.stopPropagation();
														field.handleChange( e.target.value );
													} }
													value={ field.state.value }
													name={ name }
													title={ title }
												/>
											);
										case 'Numeric':
											return (
												<Textbox
													value={ field.state.value }
													name={ name }
													type='number'
													title={ title }
												/>
											);
										case 'Switch':
											return (
												<Switch
													name={ name }
													title={ title }
												/>
											);
										case 'RadioButtonList':
											return (
												<RadioButtonList
													{ ...filter }
													onChange={ ( e ) => {
														field.handleChange( e.target.value );
														void form.handleSubmit();
													} }
													value={ field.state.value }
													className='flex flex-wrap grow'
													name={ name }
												/>
											);
									}
								} }
							</form.Field>
						);
					} ) }
					<Button type='submit'>Search</Button>
				</form>
			) }
			<Table
				rowsReorderable={ !!onRowReorder }
				isLoading={ isLoading }
				columns={ columns }
				data={ records }
				getRowId={ getRowId }
				sortBy={ sortBy[ sortIndex ] }
				sortOrder={ sortOrder[ sortIndex ] }
				onRowReorder={ onRowReorder }
				onSort={ ( sortBy, sortOrder ) => navigate( {
					to: '.',
					search: ( prev ) => ( { ...prev, sortBy: [ sortBy ], sortOrder: [ sortOrder ] } )
				} ) }
			/>
			{ hasNextPage && isFetched && (
				<Button
					disabled={ isLoading || isFetchingNextPage }
					onClick={ () => fetchNextPage() }
					className='w-fit mx-auto my-4 block!'
				>
					Load More
				</Button>
			) }
		</div>
	);

}

export default Inquire;