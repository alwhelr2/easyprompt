import Dropdown from '#/components/controls/Dropdown';
import Label from '#/components/controls/Label';
import RadioButtonList from '#/components/controls/RadioButtonList';
import Switch from '#/components/controls/Switch';
import Table from '#/components/controls/Table';
import Textbox from '#/components/controls/Textbox';
import { ConfigurationsSearchMiddleware, ConfigurationsSearchSchema } from '#/misc/routeSearches';
import {
	configurationVariableQueryOptions,
	infiniteConfigurationQueryOptions
} from '#/server/Configs/queries';
import { getNameValueCollection } from '#/server/NameValueCollection/functions';
import { updateFilter } from '#/utilities/misc';
import { queryOptions, useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute( '/IDEv2/$env/$tenant_app/Page/Configurations' )( {
	component: Configurations,
	head: () => ( { meta: [ { title: 'Configurations' } ] } ),
	validateSearch: ConfigurationsSearchSchema,
	loaderDeps: ( { search } ) => search,
	context: ( { deps } ) => ( {
		infiniteConfigurationQueryOptions: infiniteConfigurationQueryOptions( deps ),
		configurationVariableQueryOptions: configurationVariableQueryOptions( deps )
	} ),
	search: {
		middlewares: [ ConfigurationsSearchMiddleware ]
	}
} );

function Configurations() {

	const navigate = Route.useNavigate();
	const {
		filters, sortBy: [ configSortBy ], sortOrder: [ configSortOrder, varSortOrder ]
	} = Route.useSearch( {
		select: ( { filters, sortBy, sortOrder } ) => ( { filters, sortBy, sortOrder } )
	} );
	const context = Route.useRouteContext();
	const { data, isLoading: configsLoading } = useInfiniteQuery(
		context.infiniteConfigurationQueryOptions
	);
	const records = data?.pages.flatMap( ( { items: records } ) => records ) ?? [];
	const { data: varData, isLoading: varsLoading } = useQuery( {
		...context.configurationVariableQueryOptions,
		enabled: filters.configuration !== ''
	} );

	return (
		<>
			<form
				className='flex'
				onSubmit={ ( e ) => {
					e.preventDefault();
					void updateFilter( {
						key: 'filter',
						value: new FormData( e.target ).get( 'filter' ),
						navigate
					} );
				} }
			>
				<Textbox title='Variable' name='filter' />
			</form>
			<div className='flex max-xl:flex-col xl:overflow-y-hidden *:flex *:flex-col'>
				<div className='m-2 basis-[40%]'>
					<Table
						onSort={ ( sortBy, sortOrder ) => navigate( {
							to: '.',
							search: ( prev ) => ( {
								...prev,
								sortBy: [ sortBy, prev.sortBy[ 1 ] ],
								sortOrder: [ sortOrder, prev.sortOrder[ 1 ] ]
							} )
						} ) }
						isLoading={ configsLoading }
						columns={ [ {
							field: 'configuration',
							header: 'Configuration',
							headerClassName: 'w-4/5',
							cellClassName: 'w-4/5',
							sortable: true,
							sortColumn: 'Configuration'
						}, {
							field: 'count',
							header: 'Count',
							headerClassName: 'w-4/5',
							cellClassName: 'w-4/5',
							sortable: true,
							sortColumn: 'Count'
						} ] }
						data={ records }
						getRowId={ ( { configuration } ) => configuration }
						enableRowSelection={ true }
						onRowSelected={ ( { configuration }, selected ) =>
							updateFilter( {
								key: 'configuration',
								value: selected ? configuration : '',
								navigate
							} )
						}
						rowSelection={ filters.configuration }
						sortBy={ configSortBy }
						sortOrder={ configSortOrder }
					/>
				</div>
				<div className='m-2 basis-[60%]'>
					{ filters.configuration !== '' && (
						<Table
							onSort={ ( _, sortOrder ) => navigate( {
								to: '.',
								search: ( prev ) => ( {
									...prev,
									sortOrder: [ prev.sortOrder[ 0 ], sortOrder ]
								} )
							} ) }
							sortBy='Variable'
							sortOrder={ varSortOrder }
							isLoading={ varsLoading }
							columns={ [ {
								id: 'variable',
								header: 'Variable',
								headerClassName: 'w-1/4',
								cellClassName: 'w-1/4',
								render: ( {
									variable,
									variableDescription
								} ) => <Label title={ variable }>{ variableDescription }</Label>,
								sortable: true,
								sortColumn: 'Variable'
							}, {
								id: 'variableValue',
								header: 'Value',
								headerClassName: 'w-1/4',
								cellClassName: 'w-1/4',
								render: ( {
									variableDisplayType,
									nameValue,
									variableDataRule,
									variable,
									variableValue
								} ) => {
									switch ( variableDisplayType ) {
										case 'TextBox':
											return <Textbox className='w-full' defaultValue={ variableValue ?? '' } />;
										case 'Password':
										case 'PasswordBox':
											return (
												<Textbox
													className='w-full'
													type='password'
													defaultValue={ variableValue ?? '' }
												/>
											);
										case 'DropDownList':
											return nameValue && variableDataRule === 'NameValue' ? (
												<Dropdown
													defaultValue={ variableValue ?? '' }
													showDefault={ false }
													name={ variable }
													queryOptions={ queryOptions( {
														queryKey: [ 'nvc_collection', nameValue ],
														queryFn: () =>
															getNameValueCollection( {
																data: { filters: { name: nameValue, filter: '' } }
															} ),
														select: ( { items } ) =>
															items
																.filter( ( { nameValue } ) => !!nameValue )
																.map( ( { nameValue } ) => ( {
																	label: nameValue!,
																	value: nameValue!
																} ) )
													} ) }
												/>
											) : (
												<></>
											);
										case 'RadioButtonList':
											return nameValue && variableDataRule === 'NameValue' ? (
												<RadioButtonList
													defaultValue={ variableValue ?? '' }
													name={ variable }
													queryOptions={ queryOptions( {
														queryKey: [ 'nvc_collection', nameValue ],
														queryFn: () =>
															getNameValueCollection( {
																data: { filters: { name: nameValue, filter: '' } }
															} ),
														select: ( { items } ) =>
															items
																.filter( ( { nameValue } ) => !!nameValue )
																.map( ( { nameValue } ) => ( {
																	label: nameValue!,
																	value: nameValue!
																} ) )
													} ) }
												/>
											) : (
												<></>
											);
										default:
											return <></>;
									}
								}
							}, {
								id: 'cache',
								header: 'Cache',
								headerClassName: 'w-[1%]',
								cellClassName: 'w-[1%]',
								render: ( {
									cache
								} ) => <Switch defaultChecked={ cache === 'true' } />
							} ] }
							data={ varData?.items }
						/>
					) }
				</div>
			</div>
		</>
	);

}