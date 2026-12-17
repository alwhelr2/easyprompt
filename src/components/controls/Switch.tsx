import clsx from 'clsx';
import type { InputHTMLAttributes } from 'react';

// type SwitchProps = {
// 	name: string;
// 	label: string;
// 	value?: boolean;
// 	onChange?: React.ChangeEventHandler< HTMLInputElement, HTMLInputElement >;
// 	containerClassName?: string;
// 	showLabel?: boolean;
// };

// const Switch: FC< SwitchProps > = ( { name, containerClassName, label, value, onChange, showLabel = true } ) => {

// 	return (
// 		<label className={ clsx( 'pl-10 min-h-6 mr-4 ml-2 w-fit', containerClassName ) }>
// 			<input
// 				className={
// 					`checked:bg-[#0D6EFD]
// 					checked:border-[#0D6EFD]
// 					checked:bg-position-[right_center]
// 					focus:border-[color-mix(in_srgb,#0d6efd_75%,var(--french-gray-dark))]
// 					focus:[box-shadow:0_0_0_.25rem_rgba(13,110,253,.25)]
// 					active:brightness-90
// 					w-8 h-4
// 					mt-1! mr-2! -ml-10!
// 					border border-[#D9D9D9] rounded-4xl
// 					appearance-none align-top bg-contain bg-white bg-no-repeat
// 					[transition:background-position_.15s_ease-in-out]
// 					bg-position-[left_center]
// 					bg-(image:--bs-switch)
// 					checked:bg-(image:--bs-switch-checked)`
// 				}
// 				type='checkbox'
// 				role='switch'
// 				name={ name }
// 				checked={ value }
// 				onChange={ onChange }
// 			/>
// 			{ showLabel && <span className='whitespace-nowrap select-none max-w-full text-ellipsis overflow-hidden inline-block'>{ label }</span> }
// 		</label>
// 	);

// };

type SwitchProps = {
	title?: string;
	showLabel?: boolean;
} & InputHTMLAttributes< HTMLInputElement >;

function Switch( { title, showLabel = true, className, ...rest }: SwitchProps ) {

	return (
		<label className={ clsx( 'pl-10 min-h-6 mr-4 ml-2 w-fit flex', className ) }>
			<input
				className={ `checked:bg-[#0D6EFD]
					checked:border-[#0D6EFD]
					checked:bg-position-[right_center]
					focus:border-[color-mix(in_srgb,#0d6efd_75%,var(--french-gray-dark))]
					focus:[box-shadow:0_0_0_.25rem_rgba(13,110,253,.25)]
					active:brightness-90
					w-8 h-4
					mt-1! mr-2! -ml-10!
					border border-[#D9D9D9] rounded-4xl
					appearance-none align-top bg-contain bg-white bg-no-repeat
					[transition:background-position_.15s_ease-in-out]
					bg-position-[left_center]
					bg-(image:--bs-switch)
					checked:bg-(image:--bs-switch-checked)` }
				type='checkbox'
				role='switch'
				{ ...rest }
			/>
			{ showLabel && (
				<span className='whitespace-nowrap select-none max-w-full text-ellipsis overflow-hidden inline-block'>
					{ title }
				</span>
			) }
		</label>
	);

}

export default Switch;