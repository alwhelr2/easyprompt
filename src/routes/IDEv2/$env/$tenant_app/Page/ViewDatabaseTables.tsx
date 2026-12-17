import Collapse from '#/components/Collapse';
import Button from '#/components/controls/Button';
import Dropdown from '#/components/controls/Dropdown';
import Inquire from '#/components/controls/Inquire';
import Switch from '#/components/controls/Switch';
import Textbox from '#/components/controls/Textbox';
import TableColumnCell from '#/components/TableColumnCell';
import { ViewDatabaseTablesSearchSchema, ViewDatabaseTablesSearchMiddleware } from '#/misc/routeSearches';
import { infiniteDatabaseTableQueryOptions, tableSchemaQueryOptions } from '#/server/Database/queries';
import { formatDate } from '#/utilities/misc';
import { useForm } from '@tanstack/react-form';
import { queryOptions } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import clsx from 'clsx';
import { Search } from 'lucide-react';
import { useState } from 'react';

export const Route = createFileRoute( '/IDEv2/$env/$tenant_app/Page/ViewDatabaseTables' )( {
	component: ViewDatabaseTables,
	head: () => ( { meta: [ { title: 'View Database Tables' } ] } ),
	validateSearch: ViewDatabaseTablesSearchSchema,
	loaderDeps: ( { search } ) => search,
	context: ( { deps } ) => ( {
		infiniteDatabaseTableQueryOptions: infiniteDatabaseTableQueryOptions( deps )
	} ),
	search: {
		middlewares: [ ViewDatabaseTablesSearchMiddleware ]
	}
} );

function ViewDatabaseTables() {

	const context = Route.useRouteContext();
	const navigate = Route.useNavigate();
	const search = Route.useSearch();
	const { filters } = search;
	const [ searchOpen, setSearchOpen ] = useState( true );
	const [ columnFilters, setColumnFilters ] = useState( false );
	const form = useForm( {
		defaultValues: filters,
		onSubmit: async ( { value: filters } ) => {
			void navigate( {
				to: '.',
				search: ( prev ) => ( {
					...prev,
					filters
				} )
			} )
	}
	} );

	return (
		<div>
			<p className='text-[1.75rem] font-bold'>Database Tables</p>
			<form onSubmit={ ( e ) => {

				e.preventDefault();
				void form.handleSubmit();

			} } className='my-8 [box-shadow:rgba(0,0,0,0.4)_0px_2px_4px,rgba(0,0,0,0.3)_0px_7px_13px_-3px,rgba(0,0,0,0.2)_0px_-3px_0px_inset] rounded-[10px] overflow-hidden'>
				<h4 className='p-4 select-none flex cursor-pointer' onClick={ () => setSearchOpen( prev => !prev ) }><span className={ clsx( 'mr-1 transition-[transform] duration-200 ease-in-out', !searchOpen && 'rotate-x-180' ) }>⮙</span>Filters</h4>
				<Collapse
					open={ searchOpen }
				>
					<div className='flex max-sm:flex-col px-4 pt-4'>
						<Dropdown className='m-2 min-w-50' options={ [ { label: 'Application', value: 'Application' } ] } title='Connection Instance' name='ConnectionInstance' showDefault={ false } />
						<form.Field name='Schema'>
							{ ( field ) => (
								<Dropdown
									onChange={ ( e ) => {
										field.handleChange( e.target.value );
										void form.handleSubmit();
									} }
									queryOptions={ queryOptions( {
										...tableSchemaQueryOptions( { connectionInstance: 'Application' } ),
										select: ( items ) => items.map( ( {
											Name, CurrentAppPath, AppPath, Id: value
										} ) => ( {
											label: `${ Name }${ ( !!AppPath && AppPath !== '' ) ? ` (${ AppPath })` : ( !!CurrentAppPath && CurrentAppPath !== '' ? ` (${ CurrentAppPath })` : '' ) }`,
											value
										} ) )
									} ) }
									className='m-2 grow'
									title='Schema'
									name={ field.name }
									value={ filters.Schema }
								/>
							) }
						</form.Field>
						<form.Field name='TableName'>
							{ ( field ) => (
								<Textbox
									className='m-2 grow'
									title='Table Name Filter'
									name={ field.name }
									onChange={ ( e ) => field.handleChange( e.target.value ) }
									value={ field.state.value }
								/>
							) }
						</form.Field>
					</div>
					<div className='flex max-sm:flex-col sm:*:basis-1/4 sm:items-baseline px-4'>
						<form.Field name='PKFilter'>
							{ ( field ) => (
								<Dropdown
									onChange={ ( e ) => {
										field.handleChange( e.target.value );
										// void form.handleSubmit();
									} }
									options={ [ {
										label: 'Tables With Primary Keys', value: 'PK'
									}, {
										label: 'Tables Without Primary Keys', value: '!PK'
									} ] }
									className='m-2'
									title='Filter By Primary Keys (Optional)'
									name={ field.name }
								/>
							) }
						</form.Field>
						<form.Field name='IndexFilter'>
							{ ( field ) => (
								<Dropdown
									onChange={ ( e ) => {
										field.handleChange( e.target.value );
										// void form.handleSubmit();
									} }
									options={ [ {
										label: 'Tables With Other Indexes', value: '*'
									}, {
										label: 'Tables Without Other Indexes', value: '!*'
									} ] }
									className='m-2'
									title='Filter By Indexes (Optional)'
									name={ field.name }
								/>
							) }
						</form.Field>
						<form.Field name='HasRecordsFilter'>
							{ ( field ) => (
								<Dropdown
									onChange={ ( e ) => {
										field.handleChange( e.target.value );
										// void form.handleSubmit();
									} }
									options={ [ {
										label: 'Tables With Records', value: '!0'
									}, {
										label: 'Tables Without Any Records', value: '0'
									} ] }
									className='m-2'
									title='Filter By Indexes (Optional)'
									name={ field.name }
								/>
							) }
						</form.Field>
						<div className='flex flex-col'>
							<div className='cursor-pointer flex' onClick={ () => setColumnFilters( prev => !prev ) }><span className={ clsx( 'mr-1 transition-[transform] duration-200 ease-in-out', !columnFilters && 'rotate-x-180' ) }>⮙</span>Column Filters</div>
							<Collapse
								open={ columnFilters }
							>
								<Textbox
									title='Column Name Filter'
									className='block!'
								/>
								<Textbox
									title='Column Type Filter'
									className='block!'
								/>
								<Switch
									title='Exclude tables with no matching columns?'
								/>
							</Collapse>
						</div>
					</div>
					<div className='mx-auto my-4 text-center flex justify-center items-center'>
						<Button type='submit' className='inline-block p-2!'>
							<Search size={ 20 } className='stroke-white' />
						</Button>
					</div>
				</Collapse>
			</form>
			<div>
				<Inquire
					{ ...search }
					queryOptions={ context.infiniteDatabaseTableQueryOptions }
					columns={ [ {
						field: 'Schema',
						header: 'Schema',
						cellClassName: 'whitespace-nowrap w-[14%]',
						headerClassName: 'w-[14%]',
						sortable: true,
						sortColumn: 'n.nspname'
					}, {
						field: 'Name',
						header: 'Table Name',
						sortable: true,
						sortColumn: 'c.relname'
					}, {
						id: 'RowCount',
						header: 'Records',
						sortable: true,
						sortColumn: 'n_live_tup',
						cellClassName: 'w-25 text-end',
						headerClassName: 'w-25 text-end!',
						render: ( { RowCount, Schema: schema, Name: tableName } ) => (
							<div className='flex items-center justify-end'>
								{ RowCount }
								<img
									className='h-7.5 inline-block cursor-pointer'
									src='/open_modal.svg'
									alt='open_modal'
								/>
								<Route.Link
									to='/IDEv2/$env/$tenant_app/Page/ReadUpdateDatabaseRecords'
									search={ {
										filters: {
											schema, tableName
										}
									} }
									target='_blank'
								>
									<img
										className='cursor-pointer'
										src='/open.svg'
										alt='open'
									/>
								</Route.Link>
							</div>
						)
					}, {
						field: 'TableSize',
						header: 'Size',
						cellClassName: 'w-30 text-end',
						headerClassName: 'w-30 text-end!',
						sortable: true,
						sortColumn: 'pg_size_pretty(pg_relation_size(relid))'
					}, {
						id: 'ColumnCount',
						header: 'Columns',
						cellClassName: 'w-1/4 text-start',
						headerClassName: 'w-1/4 *:justify-start',
						render: ( { ColumnCount, Schema, Name } ) => (
							<TableColumnCell
								columnCount={ ColumnCount }
								table={ Name }
								schema={ Schema }
							/>
						)
					}, {
						id: 'CreatedOn',
						header: 'Created On',
						cellClassName: 'w-62.5',
						headerClassName: 'w-62.5',
						render: ( { CreatedOn } ) => formatDate( CreatedOn )
					}, {
						id: 'UpdatedOn',
						header: 'Updated On',
						cellClassName: 'w-62.5',
						headerClassName: 'w-62.5',
						render: ( { UpdatedOn } ) => formatDate( UpdatedOn )
					} ] }
				/>
			</div>
		</div>
	);

};