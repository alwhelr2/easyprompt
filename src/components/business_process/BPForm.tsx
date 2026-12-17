import type { BpForms } from '#/generated/prisma/browser';
import Button from '../controls/Button';
import Label from '../controls/Label';
import Icon from '../layout/Icon';

type BPFormProps = {
	bpform: Partial< BpForms >;
};

function BPForm( { bpform }: BPFormProps ) {

	return (
		<div className='[text-align-last:center] max-w-62.5'>
			<div className='flex flex-col relative w-fit'>
				<img src='/FormsFrame.png' width={ 240 } className='absolute h-full -z-10' />
				<div className='p-2.5 [text-align-last:start] w-[70%] break-all'><Label title='Form Name'>{ bpform.formName }</Label></div>
				<div className='p-2.5 [text-align-last:start]'><Label title='Form Description'>{ bpform.formDescription }</Label></div>
				<div className='p-2.5 [text-align-last:start]'><Label title='Designer'></Label></div>
				<div className='p-2.5 [text-align-last:start]'><Label title='View Name'>{ bpform.viewId }</Label></div>
				<div className='p-2.5 [text-align-last:start] flex items-center'>
					<Button>Designer</Button>
					<Icon type='Notes' size={ 42 } className='stroke-[#8DD1DC] cursor-pointer' />
					<Icon type='AltEdit' size={ 42 } className='stroke-cyan cursor-pointer' />
					<Icon type='Delete' size={ 42 } className='stroke-cyan! cursor-pointer' />
				</div>
			</div>
		</div>
	);

}

export default BPForm;