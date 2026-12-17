import Button from '../controls/Button';
import Label from '../controls/Label';
import Textbox from '../controls/Textbox';
import IDEBaseModal from './IDEBaseModal';

type EditNVCDescriptionProps = {
	close: () => void;
	cancel: () => void;
};

function EditNVCDescription( {
	cancel
}: EditNVCDescriptionProps ) {

	return (
		<IDEBaseModal
			modalHeader='Edit NVC Description'
			cancel={ cancel }
		>
			<form className='flex flex-col gap-4'>
				<Label title='Name'>Returned</Label>
				<Label title='Description'>Returned</Label>
				<Textbox title='New Description' />
				<Button className='w-fit mx-auto'>Save</Button>
			</form>
		</IDEBaseModal>
	);

};

export default EditNVCDescription;