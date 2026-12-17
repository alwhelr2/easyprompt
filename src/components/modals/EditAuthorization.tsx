import ManageUserAccessLevel from '../auth/ManageUserAccessLevel';
import IDEBaseModal from './IDEBaseModal';

type EditAuthorizationProps = {
	close: () => void;
	cancel: () => void;
};

function EditAuthorization( {
	cancel
}: EditAuthorizationProps ) {

	return (
		<IDEBaseModal
			cancel={ cancel }
			modalHeader='Create Authorization'
		>
			<ManageUserAccessLevel
				Mode='Add'
				UALevelType='Authorization'
			/>
		</IDEBaseModal>
	);

};

export default EditAuthorization;