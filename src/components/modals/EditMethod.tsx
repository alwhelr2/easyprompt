import Button from '../controls/Button';
import RadioButtonList from '../controls/RadioButtonList';
import Switch from '../controls/Switch';
import Textbox from '../controls/Textbox';
import IDEBaseModal from './IDEBaseModal';

type EditMethodProps = {
	close: () => void;
	cancel: () => void;
};

function EditMethod( { cancel }: EditMethodProps ) {

	return (
		<IDEBaseModal modalHeader='Method' cancel={ cancel }>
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
				<Switch title='Allow in Datasource' />
				<div className='flex justify-center gap-2'>
					<Button onClick={ cancel }>Close</Button>
					<Button>Save</Button>
				</div>
			</form>
		</IDEBaseModal>
	);

}

export default EditMethod;