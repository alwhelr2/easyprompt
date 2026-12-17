import { useForm } from '@tanstack/react-form';
import Table from '../controls/Table';
import IDEBaseModal from './IDEBaseModal';
import Dropdown from '../controls/Dropdown';
import Textbox from '../controls/Textbox';
import Button from '../controls/Button';
import { tablePathsQueryOptions, tablesQueryOptions } from '#/server/Database/queries';
import { queryOptions, useQuery } from '@tanstack/react-query';
import { useState } from 'react';

type TableLookupProps = {
	close: ( tableName: string ) => void;
	cancel: () => void;
	tablePath: string;
	connectionInstance: string;
};

function TableLookup( { cancel, close, tablePath, connectionInstance }: TableLookupProps ) {

	const [ filters, setFilters ] = useState( {
		tablePath, tableName: '',
		connectionInstance
	} );
	const form = useForm( {
		defaultValues: { tablePath, tableName: '', connectionInstance },
		onSubmit: async ( { value } ) => setFilters( value )
	} );
	const { data: tables, isLoading } = useQuery( {
		...tablesQueryOptions( filters ),
		enabled: filters.tablePath !== ''
	} );
	// useEffect( () => console.log( `tablePaths`, tablePaths ), [ tablePaths ] );

	return (
		<IDEBaseModal
			modalHeader='Table Lookup'
			cancel={ cancel }
		>
			<div>
				<form
					className='flex items-center *:not-last:flex-1 gap-2 mb-2'
					onSubmit={ ( e ) => {
						e.preventDefault();
						void form.handleSubmit();
					} }
				>
					<form.Field name='tablePath'>
						{ ( field ) => (
							<Dropdown
								instanceId='modal'
								queryOptions={ queryOptions( {
									...tablePathsQueryOptions( connectionInstance ),
									select: ( items ) => items.map( ( {
										Name
									} ) => ( {
										label: Name,
										value: `(${ Name })`
									} ) )
								} ) }
								value={ field.state.value }
								onChange={ ( e ) => field.handleChange( e.target.value ) }
								title='Table Path'
								required
							/>
						) }
					</form.Field>
					<form.Field name='tableName'>
						{ ( field ) => (
							<Textbox
								value={ field.state.value }
								onChange={ ( e ) => field.handleChange( e.target.value ) }
								title='Table Name'
							/>
						) }
					</form.Field>
					<Button className='h-fit' type='submit'>Filter</Button>
				</form>
				<Table
					columns={ [ {
						header: 'Table Name',
						id: 'TableName',
						render: ( {
							tableName
						} ) => <span className='link' onClick={ () => close( tableName ) }>{ tableName }</span>
					} ] }
					data={ tables }
					isLoading={ isLoading }
				/>
			</div>
		</IDEBaseModal>
	);

};

export default TableLookup;