import { lazy, useRef, useState, Suspense } from 'react';
import Button from '../controls/Button';
import Dropdown from '../controls/Dropdown';
import Switch from '../controls/Switch';
import Textbox from '../controls/Textbox';
import IDEBaseModal from './IDEBaseModal';
import { queryOptions } from '@tanstack/react-query';
import { getProjects } from '#/server/Projects/functions';
import type { CKEditor } from '@ckeditor/ckeditor5-react';
import type { ClassicEditor } from 'ckeditor5';

type SelectProjectProps = {
	close: () => void;
	cancel: () => void;
	mode: 'Select' | 'AddNew' | 'Checkout';
	entityId: string;
	entityType: string;
};

const Editor = lazy( async () => import( '../controls/Editor' ) );

function SelectProject( { close, cancel, mode, entityId: _eId, entityType }: SelectProjectProps ) {

	const [ newProject, setNewProject ] = useState( false );
	const editorRef = useRef< CKEditor< ClassicEditor > >( null );

	return (
		<IDEBaseModal
			modalHeader={
				mode === 'Checkout'
					? 'Select Project and Checkout'
					: mode === 'AddNew'
						? 'Add Project'
						: 'Select Project'
			}
			cancel={ cancel }
		>
			<form
				onSubmit={ ( e ) => {
					e.preventDefault();
					console.log( `editorRef`, editorRef.current?.editor?.getData() );
				} }
				className='bg-white p-4 flex flex-col *:m-3'
			>
				{ !newProject && (
					<Dropdown
						queryOptions={ queryOptions( {
							queryKey: [ 'projects' ],
							queryFn: getProjects,
							select: ( { items } ) =>
								items.map( ( { name, projectId } ) => ( { label: name ?? '', value: projectId ?? '' } ) )
						} ) }
						name='Project'
						title='Project'
						required
					/>
				) }
				<Switch
					title='Add New Project'
					name='AddNewProject'
					checked={ newProject }
					onChange={ () => setNewProject( ( prev ) => !prev ) }
				/>
				{ newProject && (
					<>
						<Dropdown title='Primary Task' name='PrimaryTask' />
						<Textbox title='Project Name' name='ProjectName' required />
						<Suspense fallback={ <img className='m-8' src='/EP_Loading.gif' /> }>
							<Editor ref={ editorRef } />
						</Suspense>
					</>
				) }
				<div className='flex justify-evenly'>
					<Button onClick={ close }>Close</Button>
					{ !newProject ? (
						<Button type='submit'>
							{ mode === 'Checkout'
								? `Select Project and Checkout ${ entityType === 'BusinessProcess' ? 'Process' : entityType }`
								: mode === 'AddNew'
									? 'Add Project'
									: 'Select Project' }
						</Button>
					) : (
						<Button type='submit'>
							{ mode === 'Checkout'
								? `Add Project and Checkout ${ entityType === 'BusinessProcess' ? 'MDM Process' : entityType === 'Entity' ? 'MDM Entity' : entityType === 'Method' ? 'Function' : entityType }`
								: mode === 'AddNew'
									? 'Add Project'
									: 'Add and Select Project' }
						</Button>
					) }
				</div>
			</form>
		</IDEBaseModal>
	);

}

export default SelectProject;