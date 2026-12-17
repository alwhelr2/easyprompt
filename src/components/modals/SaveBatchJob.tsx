import Button from '../controls/Button';
import Dropdown from '../controls/Dropdown';
import RadioButtonList from '../controls/RadioButtonList';
import Textbox from '../controls/Textbox';
import IDEBaseModal from './IDEBaseModal';

type SaveBatchJobProps = {
	close: () => void;
	cancel: () => void;
};

function SaveBatchJob( { cancel }: SaveBatchJobProps ) {

	return (
		<IDEBaseModal modalHeader='Save Batch Job' cancel={ cancel }>
			<form
				onSubmit={ ( e ) => {
					e.preventDefault();
				} }
				className='flex flex-col gap-2'
			>
				<RadioButtonList
					defaultValue='LowCode'
					options={ [ {
						label: 'Low-Code',
						value: 'LowCode'
					}, {
						label: 'No-Code',
						value: 'NoCode'
					} ] }
					name='DesignMode'
				/>
				<Textbox title='Name' />
				<Textbox title='Description' />
				<Dropdown title='Server' />
				<div className='flex justify-center gap-2'>
					<Button onClick={ cancel }>Close</Button>
					<Button>Save</Button>
				</div>
			</form>
		</IDEBaseModal>
	);

}

export default SaveBatchJob;