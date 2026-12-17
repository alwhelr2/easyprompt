import Button from '#/components/controls/Button';
import Inquire from '#/components/controls/Inquire';
import Label from '#/components/controls/Label';
import Textbox from '#/components/controls/Textbox';
import EditNVCDescription from '#/components/modals/EditNVCDescription';
import { useModal } from '#/contexts/ModalContext';
import { NameValuesSearchMiddleware, NameValuesSearchSchema } from '#/misc/routeSearches';
import { moveNameValueMutationOptions } from '#/server/NameValueCollection/mutations';
import {
	infiniteNameValueCollectionQueryOptions,
	nameValueQueryOptions
} from '#/server/NameValueCollection/queries';
import { InquireSearchOptions } from '#/utilities/misc';
import { useForm } from '@tanstack/react-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createFileRoute, notFound } from '@tanstack/react-router';
import { SquarePen, Trash2 } from 'lucide-react';

export const Route = createFileRoute( '/IDEv2/$env/$tenant_app/Page/NVCHome' )( {
	component: NVCHome,
	validateSearch: NameValuesSearchSchema,
	loaderDeps: ( { search } ) => search,
	context: ( { deps } ) => ( {
		infiniteNameValueCollectionQueryOptions: infiniteNameValueCollectionQueryOptions( deps ),
		nameValueQueryOptions: nameValueQueryOptions( deps.filters.name )
	} ),
	beforeLoad: async ( { context } ) => {
		const nv = await context.queryClient.query( context.nameValueQueryOptions );
		if ( !nv )
			throw notFound( {
				data: 'Invalid name value!'
			} );
		return { nv };
	},
	head: () => ( { meta: [ { title: 'NVC Home' } ] } ),
	search: {
		middlewares: [ NameValuesSearchMiddleware ]
	}
} );

function NVCHome() {

	const openModal = useModal();
	const queryClient = useQueryClient();
	const search = Route.useSearch( InquireSearchOptions );
	const context = Route.useRouteContext();
	const navigate = Route.useNavigate();
	const form = useForm( {
		defaultValues: { NameValue: '', NameValueDescription: '' }
		// onSubmit: async ( { value: { NameValue: nameValue, NameValueDescription: nameValueDescription } } ) => addNameValue( { name, nameValue, nameValueDescription, ...params } )
	} );

	const { mutate: moveNameValue } = useMutation( {
		...moveNameValueMutationOptions,
		onSuccess: () => queryClient.invalidateQueries( { queryKey: [ 'name_value_collection' ] } )
	} );

	return (
		<>
			<div className='flex max-sm:flex-col *:basis-1/3 mb-6 sm:items-center'>
				<Label title='Name'>{ context.nv.name }</Label>
				<Label title='Description'>{ context.nv.description }</Label>
				<a>Checkout to Change Description</a>
			</div>
			<form
				onSubmit={ async ( e ) => {
					e.preventDefault();
					await form.handleSubmit();
					form.reset();
				} }
				className='mb-4 flex items-center max-sm:*:not-last:grow *:last:basis-auto sm:*:not-last:basis-1/3 *:m-1 max-sm:*:first:basis-full flex-wrap'
			>
				<form.Field name='NameValue'>
					{ ( { state: { value }, name, handleChange } ) => (
						<Textbox
							name={ name }
							value={ value }
							onChange={ ( e ) => handleChange( e.target.value ) }
							required
							title='Name Value'
						/>
					) }
				</form.Field>
				<form.Field name='NameValueDescription'>
					{ ( { state: { value }, name, handleChange } ) => (
						<Textbox
							name={ name }
							value={ value }
							onChange={ ( e ) => handleChange( e.target.value ) }
							title='Description'
						/>
					) }
				</form.Field>
				<span className='max-sm:basis-1/5'>
					<Button type='submit'>+</Button>
				</span>
			</form>
			<Inquire
				{ ...search }
				onRowReorder={ ( from, to, { name, nameValue } ) => {
					if ( name && nameValue ) moveNameValue( { dragIndex: from, dropIndex: to, name, nameValue } );
				} }
				rowsReorderable
				getRowId={ ( {
					nameValue
				} ) => nameValue! }
				onFilter={ ( filters ) =>
					navigate( {
						to: '.',
						search: ( prev ) => ( {
							...prev,
							filters: {
								...prev.filters,
								...filters
							}
						} )
					} )
				}
				queryOptions={ context.infiniteNameValueCollectionQueryOptions }
				filterControls={ [ {
					type: 'Textbox',
					filterName: 'filter',
					title: 'Filter'
				} ] }
				columns={ [ {
					field: 'nameValue',
					header: 'Name Value',
					sortable: true,
					sortColumn: 'NameValue'
				}, {
					field: 'nameValueDescription',
					header: 'Description',
					sortable: true,
					sortColumn: 'NameValueDescription'
				}, {
					field: 'idx',
					header: 'Idx',
					sortable: true,
					sortColumn: 'idx'
				}, {
					id: 'edit',
					headerClassName: 'min-w-fit w-[1%]',
					cellClassName: 'min-w-fit w-[1%]',
					render: () => <SquarePen onClick={ () => openModal( EditNVCDescription ) } className='stroke-cyan cursor-pointer' size={ 42 } />
				}, {
					id: 'delete',
					headerClassName: 'min-w-fit w-[1%]',
					cellClassName: 'min-w-fit w-[1%]',
					render: () => <Trash2 size={ 46 } className='text-red-700 cursor-pointer' />
				} ] }
			/>
		</>
	);

}