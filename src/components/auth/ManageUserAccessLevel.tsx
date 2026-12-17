import Button from '../controls/Button';
import Label from '../controls/Label';
import Textbox from '../controls/Textbox';

type ManageUserAccessLevelProps = {
	UALevelType: string;
	Mode: 'Add' | 'Edit';
};

function ManageUserAccessLevel( {
	UALevelType,
	Mode
}: ManageUserAccessLevelProps ) {

	return (
		<form className='flex flex-col gap-8'>
			<div className='flex *:grow gap-2'>
				{ Mode === 'Add' ?
					<Textbox title={ UALevelType } /> :
					<Label title={ UALevelType }></Label>
				}
				{ Mode === 'Add' ?
					<Textbox title='Description' /> :
					<Label title='Description'></Label>
				}
			</div>
			<div className='flex justify-center gap-2'>
				<Button>Cancel</Button>
				<Button>Create</Button>
			</div>
		</form>
	);

};

export default ManageUserAccessLevel;