import { useQuery } from '@tanstack/react-query';
import { Fragment } from 'react';
import Textbox from '@/components/controls/Textbox';
import Table from '@/components/controls/Table';
import { getRouteApi } from '@tanstack/react-router';
import Icon from './Icon';

type FilesProps = {
	location: 'App' | 'Web';
};

const Files = ( { location }: FilesProps ) => {

	const routeApi = getRouteApi( `/IDEv2/$env/$tenant_app/Page/${ location }StaticFiles` );
	const navigate = routeApi.useNavigate();
	const { directoryListingOptions, app, env, tenant } = routeApi.useRouteContext( {
		select: ( { directoryListingOptions, app, env, tenant } ) => ( { directoryListingOptions, app, env, tenant } )
	} );

	const dirPath = location === 'App' ? 'appfiles' : 'webfiles';
	const { folderPath, ...rest } = routeApi.useSearch( {
		select: ( { folderPath, sortBy, sortOrder } ) => ( { folderPath, sortBy, sortOrder } )
	} );
	const { data, isLoading: _isLoading } = useQuery( directoryListingOptions );

	const folders = data?.filter( ( { type } ) => type === 'folder' ).map( ( { name: FolderName } ) => ( { FolderName } ) ) ?? [];
	const files = data?.filter( ( { type } ) => type === 'file' ).map( ( { name: FileName, path, size, modifiedAt } ) => ( {
		FileName,
		Size: size,
		LastUpdated: modifiedAt,
		Path: `https://easyprocess.adrianwheeler.dev/files/${ tenant }_${ app }/${ env }/${ dirPath }/${ path }`
	} ) ) ?? [];

	return (
		<div className='flex max-xl:flex-col xl:overflow-hidden'>
			<div className='m-2 basis-4/10'>
				<div className='flex flex-wrap items-center'>
					<routeApi.Link
						title='Root Folder'
						className='no-underline m-2 text-xl font-bold text-cyan transition-[transform] duration-300 ease-in-out cursor-pointer'
						to='.'
						search={ { folderPath: [] } }
					>⮙</routeApi.Link>
					{ folderPath.map( ( folder, i ) => (
						<Fragment key={ folderPath.slice( 0, i + 1 ).toString() }>
							{ i > 0 && '/' }
							<routeApi.Link
								className='whitespace-nowrap m-2'
								to='.'
								search={ { folderPath: folderPath.slice( 0, i + 1 ) } }
							>
								{ folder }
							</routeApi.Link>
						</Fragment>
					) ) }
				</div>
				<form className='flex *:basis-full items-center *:m-2 w-3/4'>
					<Textbox title='Folder Search' name='FolderSearch' />
					<Icon
						type='Search'
						size={ 35 }
						className='stroke-2 bg-cyan text-white inline-block p-1.5 rounded-sm basis-auto! cursor-pointer'
					/>
				</form>
				<Table
					columns={ [ {
						id: 'FolderName',
						header: 'Folder Name',
						headerClassName: 'w-4/5',
						cellClassName: 'w-4/5',
						render: ( {
							FolderName
						} ) => (
							<routeApi.Link
								className='w-fit'
								to='.'
								search={ { folderPath: [ ...folderPath, FolderName ] } }
							>
								{ FolderName }
							</routeApi.Link>
						)
					}, {
						id: 'DeleteAction',
						header: '',
						headerClassName: 'w-[8%]',
						cellClassName: 'w-[8%]',
						render: () => <Icon type='Delete' size={ 28 } className='mx-auto cursor-pointer' />
					} ] }
					data={ folders }
				/>
			</div>
			<div className='m-2 grow flex flex-col'>
				<div className='flex *:basis-full items-center *:m-2 w-1/2 max-xl:w-3/4'>
					<Textbox title='File Search' name='FileSearch' />
					<Icon
						type='Search'
						size={ 35 }
						className='stroke-2 bg-cyan text-white inline-block p-1.5 rounded-sm basis-auto! cursor-pointer'
					/>
				</div>
				<Table
					{ ...rest }
					onSort={ ( sortBy, sortOrder ) =>
						navigate( {
							to: '.',
							search: ( prev ) => ( {
								...prev,
								sortBy, sortOrder
							} )
						} )
					}
					columns={ [ {
						id: 'FileName',
						header: 'File Name',
						render: ( {
							FileName
						} ) => (
							<a
								target='_blank'
								href={ `/files/${ tenant }_${ app }/${ env }/${ dirPath }/${ folderPath.join( '/' ) }/${ FileName }` }
								download={ FileName }
							>
								{ FileName }
							</a>
						),
						sortable: true,
						sortColumn: 'fileName'
					}, {
						field: 'Size',
						header: 'Size',
						sortable: true,
						sortColumn: 'size'
					}, {
						field: 'LastUpdated',
						header: 'Last Updated',
						sortable: true,
						sortColumn: 'lastUpdated'
					}, {
						field: 'Path',
						header: 'Path'
					}, {
						id: 'DeleteAction',
						header: '',
						headerClassName: 'w-[8%]',
						cellClassName: 'w-[8%]',
						render: () => <Icon type='Delete' size={ 28 } className='mx-auto cursor-pointer' />
					} ] }
					data={ files }
				/>
			</div>
		</div>
	);

};

export default Files;