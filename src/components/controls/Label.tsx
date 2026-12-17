import type { HTMLAttributes } from 'react';

type LabelProps = {
	title?: string | null;
} & HTMLAttributes< HTMLDivElement >;

function Label( { children, title, ...rest }: LabelProps ) {

	return (
		<div className='w-fit' { ...rest }>
			<label className='block text-sm font-bold text-blue'>{ title }</label>
			<span>{ children }</span>
		</div>
	);

}

export default Label;