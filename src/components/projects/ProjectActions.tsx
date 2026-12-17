import { useModal } from '#/contexts/ModalContext';
import type { ScmNoCodeProjects, ScmNoCodeProjectObjects } from '#/generated/prisma/browser';
import Button from '../controls/Button';
import AddNewObject from '../modals/AddNewObject';

function ProjectActions( {
	project,
	projectObjects
}: {
	project: Partial< ScmNoCodeProjects >;
	projectObjects: ScmNoCodeProjectObjects[];
} ) {

	const openModal = useModal();
	const deleteExisting =
			project?.currentPath === 'DV' && projectObjects.some( ( { isDelete } ) => isDelete === 'True' ),
		undoCheckoutAll = project?.currentPath === 'DV',
		everythingElse =
			project?.currentPath === 'DV' &&
			projectObjects.some( ( { isDelete } ) => isDelete === 'False' || !isDelete );

	return (
		<>
			<h4>Actions</h4>
			{ everythingElse && (
				<>
					<Button onClick={ () => openModal( AddNewObject ) }>Add New Object</Button>
					<Button>Add Existing Object</Button>
					<Button>Duplicate Existing Object</Button>
				</>
			) }
			{ deleteExisting && <Button>Delete Existing Object</Button> }
			{ undoCheckoutAll && <Button>Undo Checkout (All Objects)</Button> }
			{ everythingElse && <Button>Import From XML</Button> }
			<Button>Check for Sensitive Data</Button>
		</>
	);

}

export default ProjectActions;