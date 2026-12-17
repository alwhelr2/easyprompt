import { queryOptions } from '@tanstack/react-query';
import Dropdown from '../controls/Dropdown';
import IDEBaseModal from './IDEBaseModal';
import { getSCMObjectTypes } from '#/server/Projects/functions';
import { useModal } from '#/contexts/ModalContext';
import EditMethod from './EditMethod';
import SaveBatchJob from './SaveBatchJob';
import EditMDMProcesses from './EditMDMProcesses';
import EditAuthorization from './EditAuthorization';

type AddNewObjectProps = {
	close: () => void;
	cancel: () => void;
};

function AddNewObject( { close, cancel }: AddNewObjectProps ) {

	const openModal = useModal();

	return (
		<IDEBaseModal modalHeader='Add New Object' cancel={ cancel }>
			<form
				onSubmit={ ( e ) => {
					e.preventDefault();
				} }
			>
				<Dropdown
					queryOptions={ queryOptions( {
						queryKey: [ 'objectTypes' ],
						queryFn: getSCMObjectTypes,
						select: ( { items } ) =>
							items.map( ( { description, objectType } ) => ( {
								label: description ?? '',
								value: objectType ?? ''
							} ) )
					} ) }
					title='Type'
					onChange={ async ( event ) => {
						const type = event.currentTarget.value;
						let foundType = true,
							modal = null;
						if ( type === 'Method' ) modal = EditMethod;
						else if ( type === 'Authorization' ) modal = EditAuthorization;
						else if ( type === 'EP_BatchJob' ) modal = SaveBatchJob;
						else if ( type === 'BusinessProcess' ) modal = EditMDMProcesses;
						else foundType = false;
						if ( foundType && modal ) {
							close();
							void openModal( modal );
						}
					} }
				/>
			</form>
		</IDEBaseModal>
	);

}

export default AddNewObject;