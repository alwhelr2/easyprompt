import Button from '#/components/controls/Button';
import Dropdown from '#/components/controls/Dropdown';
import Label from '#/components/controls/Label';
import Switch from '#/components/controls/Switch';
import Table from '#/components/controls/Table';
import Textbox from '#/components/controls/Textbox';
import TableLookup from '#/components/modals/TableLookup';
import { useModal } from '#/contexts/ModalContext';
import type { NoCodeGridFilters } from '#/generated/prisma/browser';
import { getDatabaseConnectionInstances } from '#/server/Database/functions';
import { tablePathsQueryOptions } from '#/server/Database/queries';
import { datasourceColQueryOptions, datasourceFilterQueryOptions, datasourceQueryOptions, datasourceTableJoinColumnQueryOptions, datasourceTableJoinQueryOptions } from '#/server/Datasources/queries';
import type { TableColumn } from '#/types/table';
import { conditionalString, tryCatch } from '#/utilities/misc';
import { queryOptions, useQuery } from '@tanstack/react-query';
import { createFileRoute, notFound } from '@tanstack/react-router';
import { Copy, Link2, Search, SquareArrowOutUpRight, SquarePen, Trash2 } from 'lucide-react';
import { useState } from 'react';
import * as z from 'zod';

export const Route = createFileRoute( '/IDEv2/$env/$tenant_app/Page/DatasourceDesigner' )( {
	component: DatasourceDesigner,
	validateSearch: z.object( {
		DatasourceId: z.string(),
		ProcessId: z.string().optional()
	} ),
	loaderDeps: ( { search } ) => search,
	context: ( {
		deps: { DatasourceId: gridId }
	} ) => ( {
		datasourceQueryOptions: datasourceQueryOptions( { filters: { gridId } } ),
		datasourceColQueryOptions: datasourceColQueryOptions( { filters: { gridId } } ),
		datasourceTableJoinQueryOptions: datasourceTableJoinQueryOptions( { filters: { gridId } } ),
		datasourceTableJoinColumnQueryOptions: datasourceTableJoinColumnQueryOptions( { filters: { gridId } } ),
		datasourceFilterQueryOptions: datasourceFilterQueryOptions( { filters: { gridId } } )
	} ),
	loader: async ( { context } ) => {
		const datasource = await context.queryClient.query( context.datasourceQueryOptions );
		if ( !datasource )
			throw notFound( {
				data: 'Invalid datasource!'
			} );
		return datasource;
	},
	head: ( { loaderData } ) => ( { meta: [ { title: loaderData?.gridName ? `${ loaderData.gridName } - Datasource Designer` : 'Datasource Designer' } ] } )
} );

function DatasourceDesigner() {

	const openModal = useModal();
	const {
		ProcessId: processId
	} = Route.useSearch( { select: ( { ProcessId } ) => ( { ProcessId } ) } );
	const {
		gridId,
		gridName,
		gridDescription,
		pageName,
		pageTitle,
		defaultSortColumn,
		defaultSortOrder,
		connectionInstance: connInstance,
		tableName
	} = Route.useLoaderData();
	const {
		datasourceColQueryOptions,
		datasourceFilterQueryOptions,
		datasourceTableJoinQueryOptions,
		datasourceTableJoinColumnQueryOptions,
		env, tenant, app
	} = Route.useRouteContext( { select: ( {
		datasourceColQueryOptions,
		datasourceTableJoinQueryOptions,
		datasourceFilterQueryOptions,
		datasourceTableJoinColumnQueryOptions,
		env, tenant, app
	} ) => ( {
		datasourceColQueryOptions,
		datasourceTableJoinQueryOptions,
		datasourceFilterQueryOptions,
		datasourceTableJoinColumnQueryOptions,
		env, tenant, app
	} ) } );
	const [ tPath, tblName ] = tableName?.split( '.' ) ?? [];

	const { data: gridTableJoins, isLoading: gridTableJoinsLoading } = useQuery( datasourceTableJoinQueryOptions );
	const { data: gridTableJoinColumns, isLoading: gridTableJoinColumnsLoading } = useQuery( datasourceTableJoinColumnQueryOptions );
	const { data: gridFilters, isLoading: filtersLoading } = useQuery( datasourceFilterQueryOptions );
	const { data: gridCols, isLoading: columnsLoading } = useQuery( datasourceColQueryOptions );
	const tableJoinsLoading = gridTableJoinsLoading || gridTableJoinColumnsLoading;
	const [ connectionInstance, setConnectionInstance ] = useState( connInstance ?? '' );
	const [ tablePath, setTablePath ] = useState( tPath ?? '' );

	const hiddenFilters = gridFilters?.filter( ( { filterType } ) => filterType === 'Hidden' );
	const userFilters = gridFilters?.filter( ( { filterType } ) => filterType === 'User' );

	const filterColumns: TableColumn< NoCodeGridFilters >[] = [
		{ id: 'active', header: 'Active', render: ( { active } ) => (
			<Switch defaultChecked={ active?.toLowerCase() === 'true' } />
		) },
		{ id: 'columnName', header: 'Column', render: ( { columnName, tableName } ) => <>{ columnName } ({ tableName })</> },
		{ id: 'valueType', header: 'Value Type', render: ( { valueType } ) => <>{ valueType === 'QueryString' ? 'External' : valueType }</> },
		{ field: 'value', header: 'Value' },
		{ field: 'dataType', header: 'Datatype' },
		{ field: 'operator', header: 'Operator' },
		{ field: 'ignoreBlanks', header: 'Ignore Blanks' },
		{ field: 'andOr', header: 'And/Or' },
		{ field: 'idx', header: 'IDX' },
		{ id: 'edit', header: '', headerClassName: 'w-[3%]', cellClassName: 'text-center min-w-16.5 w-[3%] *:align-middle', render: () => <span onClick={ () => {}/*() => openModal( AddEditDatasourceFilter, { type: 'Edit' } )*/ } className='inline-block' title='Edit Filter' ><SquarePen className='stroke-cyan cursor-pointer' size={ 42 } /></span> },
		{ id: 'delete', header: '', headerClassName: 'w-[3%]', cellClassName: 'w-[3%] text-center *:align-middle', render: () => <span title='Delete Filter' className='inline-block'><Trash2 size={ 46 } className='text-red-700 cursor-pointer' /></span> }
	];

	const defaultSortColumnName = gridCols?.find( ( { columnId } ) => columnId === defaultSortColumn )?.columnName;
	const DatasourceTitleLabel = `${ gridName }${ conditionalString( gridDescription !== '', ` (${ gridDescription })` ) }`;
	const DatasourceSortLabel = conditionalString( defaultSortColumn !== '', `${ ( !!defaultSortColumnName && defaultSortColumnName !== '' ) ? defaultSortColumnName : defaultSortColumn  }${ conditionalString( defaultSortOrder !== '', ` ${ defaultSortOrder }` ) }` );
	const DatasourcePageTitleLabel = conditionalString( !!pageName && pageName !== '', `${ pageName }${ conditionalString( !!pageTitle && pageTitle !== '', ` (${ pageTitle })` ) }` );
	const DatasourceWidgetFlagsLabel = ``;

	const findTableName = ( tableJoinId: string ) => gridTableJoins?.find( ( { tableJoinId: tJId } ) => tableJoinId === tJId );

	return (
		<div>
			<div className='border rounded-lg px-1.5'>
				<div className='text-[150%] font-medium flex items-center p-1'>
					<div className='mr-2 text-ellipsis overflow-hidden whitespace-nowrap'>{ DatasourceTitleLabel }</div>
					<div className='flex'>
						<span onClick={ () => {} } className='inline-block cursor-pointer' title='Edit Datasource'><SquarePen className='stroke-cyan' size={ 42 } /></span>
						<span title='Manage Datasource Links' className='inline-block cursor-pointer'><Link2 className='stroke-cyan cursor-pointer' size={ 42 } /></span>
						<Route.Link target='_blank' to='/$env/$tenant_app/Page/NCGridPage' search={ { gridId, processId } } title='Test Datasource - New Tab' className='inline-block cursor-pointer'><SquareArrowOutUpRight className='stroke-cyan' size={ 42 } /></Route.Link>
						<span onClick={ () => navigator.clipboard.writeText( `${ window.location.origin }/${ env }/${ tenant }_${ app }/Page/NCGridPage?gridId=${ gridId }${ processId ? `&processId=${ processId  }` : '' }` ) } title='Copy Datasource Link'><Copy className='stroke-cyan cursor-pointer' size={ 42 } /></span>
					</div>
				</div>
				<div className='flex *:first:grow-2 *:not-first:grow p-1'>
					<Label title='Page'>{ DatasourcePageTitleLabel }</Label><Label title='Widget Flags'>{ DatasourceWidgetFlagsLabel }</Label>
				</div>
				<div className='p-1'>
					{ ( defaultSortColumn !== '' && defaultSortOrder !== '' && !!defaultSortColumnName ) && <Label title='Default Sort'>{ DatasourceSortLabel }</Label> }
				</div>
				<div className='flex *:not-last:flex-1 *:m-1 p-1 items-center max-md:flex-col max-md:*:w-full'>
					<Dropdown
						onChange={ ( e ) => setConnectionInstance( e.target.value ) }
						required
						title='Connection Instance'
						name='ConnectionInstance'
						queryOptions={ queryOptions( {
							queryKey: [ 'database_connection_instances' ],
							queryFn: getDatabaseConnectionInstances,
							select: ( items ) => items.map( ( { instanceDescription: label, instance: value } ) => ( {
								label: label ?? '', value
							} ) )
						} ) }
						value={ connectionInstance }
					/>
					<Dropdown
						onChange={ ( e ) => setTablePath( e.target.value ) }
						required
						title='Table Path'
						name='TablePath'
						queryOptions={ queryOptions( {
							...tablePathsQueryOptions( connectionInstance ),
							select: ( items ) => items.map( ( {
								Name
							} ) => ( {
								label: Name,
								value: `(${ Name })`
							} ) )
						} ) }
						value={ tablePath }
					/>
					<Textbox
						onChange={ () => {} }
						iconDisabled={ false }
						disabled
						name='TableName'
						title='Table Name'
						value={ tblName }
						icon={ <Search className='stroke-black' size={ 20 } /> }
						onIconClick={ async () => {
							const { data: tableName, error } = await tryCatch( openModal< string >( TableLookup, {
								tablePath,
								connectionInstance
							} ) );
							if ( !error ) console.log( `tableName`, tableName );
						} }
					/>
					<Button>Save</Button>
				</div>
			</div>
			<div className='font-medium text-[110%] mt-8 p-2 flex items-center gap-1'>
				<span>Join Tables</span>
				<span className='inline-block' title='Edit Table Joins'>
					<SquarePen className='stroke-cyan cursor-pointer' size={ 42 } />
				</span>
			</div>
			<Table
				data={ gridTableJoins }
				columns={ [
					{ id: 'active', header: 'Active', render: ( { active } ) => (
						<Switch defaultChecked={ active === 'true' } />
					) },
					{ field: 'tableName', header: 'Table Name', render: ( {
						tableName,
						alias,
						type
					} ) => `${ type } JOIN ${ alias } (${ tableName })` },
					{ id: 'joinOn', header: 'Join On', render: ( { tableJoinId } ) => (
						gridTableJoinColumns?.filter( ( {
							tableJoinId: tJId
						} ) => tJId === tableJoinId ).map( ( {
							fromColumn,
							fromTable,
							toColumn,
							toTable,
							operator
						} ) => `(${ !fromTable ? fromColumn : `${ findTableName( fromTable )?.alias }.${ fromColumn }` } ${ operator } ${ !toTable ? toColumn : findTableName( toTable )?.alias }.${ toColumn })` ).join( ' AND ' )
					) },
					{ field: 'priority', header: 'Priority' }
				] }
				isLoading={ tableJoinsLoading }
			/>
			<div className='font-medium text-[110%] mt-8 p-2 flex items-center gap-1'>
				<span>Columns</span>
				<Button className='py-0.5! px-2!' onClick={ () => {} }>+</Button>
			</div>
			<Table
				rowsReorderable
				getRowId={ ( { gridId, columnId } ) => `${ gridId }_${ columnId }` }
				data={ gridCols }
				columns={ [
					{ id: 'active', header: 'Active', render: ( { active } ) => (
						<Switch defaultChecked={ active?.toLowerCase() === 'true' } />
					) },
					{ field: 'columnName', header: 'Column Name' },
					{ field: 'columnDescription', header: 'Column Description' },
					{ field: 'pageVisibility', header: 'Page Visibility' },
					{ field: 'idx', header: 'IDX' },
					{ id: 'Edit', header: '', render: () => (
						<span onClick={ () => {} } className='inline-block' title='Edit Filter' >
							<SquarePen className='stroke-cyan cursor-pointer' size={ 42 } />
						</span>
					), headerClassName: 'w-[3%]', cellClassName: 'text-center min-w-16.5 w-[3%] *:align-middle' },
					{ id: 'Delete', header: '', render: () => (
						<span title='Delete Filter' className='inline-block'>
							<Trash2 size={ 46 } className='text-red-700 cursor-pointer' />
						</span>
					), headerClassName: 'w-[3%]', cellClassName: 'text-center min-w-16.5 w-[3%] *:align-middle' }
				] }
				isLoading={ columnsLoading }
			/>
			<div className='font-medium text-[110%] mt-8 p-2 flex items-center gap-1'>
				<span>Hidden Filters</span>
				<Button className='py-0.5! px-2!' onClick={ () => {} }>+</Button>
			</div>
			<Table
				data={ hiddenFilters }
				rowsReorderable
				getRowId={ ( { gridId, filterId } ) => `${ gridId }_${ filterId }` }
				columns={ filterColumns }
				isLoading={ filtersLoading }
			/>
			<div className='font-medium text-[110%] mt-8 p-2 flex items-center gap-1'>
				<span>User Filters</span>
				<Button className='py-0.5! px-2!' onClick={ () => {} }>+</Button>
			</div>
			<Table
				data={ userFilters }
				rowsReorderable
				getRowId={ ( { gridId, filterId } ) => `${ gridId }_${ filterId }` }
				columns={ filterColumns.toSpliced( 2, 0, { id: 'controlType', header: 'Control', render: ( {
					controlType,
					controlTitle
				} ) => <Label title={ controlTitle ?? '' }>{ controlType }</Label> } ) }
				isLoading={ filtersLoading }
			/>
		</div>
	);

}