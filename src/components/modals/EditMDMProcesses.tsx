import Button from '../controls/Button';
import Label from '../controls/Label';
import IDEBaseModal from './IDEBaseModal';
import Textbox from '../controls/Textbox';
import Dropdown from '../controls/Dropdown';
import Switch from '../controls/Switch';

type EditMDMProcessesProps = {
	close: () => void;
	cancel: () => void;
	ProcessId?: string;
};

function EditMDMProcesses( { cancel, ProcessId }: EditMDMProcessesProps ) {

	return (
		<IDEBaseModal modalHeader='Save Batch Job' cancel={ cancel }>
			<form
				onSubmit={ ( e ) => {
					e.preventDefault();
				} }
				className='flex flex-col gap-2'
			>
				{ ProcessId && <Label title='Process Id' children={ ProcessId } /> }
				<Textbox title='Name' />
				<Textbox title='Description' />
				<Textbox title='Request Description Variable' />
				<Dropdown title='Email Connection Instance' />
				<Textbox title='Icon' />
				<Textbox title='BP Request Id Prefix (ex: MDM-)' />
				<Dropdown title='Default Mode' />
				<div className='flex justify-evenly *:m-2'>
					<Switch title='Unique External Id' />
					<Switch title='Audit' />
					<Switch title='Enforce Role Security' />
				</div>
				<Dropdown title='Admin Actor Type' />
				<Dropdown title='Admin Actor Id' />
				<Dropdown title='Error Email Template' />
				<div className='flex justify-center gap-2'>
					<Button onClick={ cancel }>Close</Button>
					<Button>Save</Button>
				</div>
			</form>
		</IDEBaseModal>
	);

}

export default EditMDMProcesses;