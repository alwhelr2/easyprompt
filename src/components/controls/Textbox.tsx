import clsx from 'clsx';
import type { DetailedHTMLProps, InputHTMLAttributes, ReactNode, TextareaHTMLAttributes, MouseEvent } from 'react';

type InputProps = {
	title?: string;
	textArea?: undefined;
	inlineLabel?: boolean;
	icon?: ReactNode;
	onIconClick?: ( e: MouseEvent< HTMLSpanElement > ) => void;
	iconDisabled?: boolean;
} & DetailedHTMLProps< InputHTMLAttributes< HTMLInputElement >, HTMLInputElement >;

type TextAreaProps = {
	title?: string;
	textArea: true;
	inlineLabel?: undefined;
	icon?: ReactNode;
	onIconClick?: ( e: MouseEvent< HTMLSpanElement > ) => void;
	iconDisabled?: boolean;
} & DetailedHTMLProps< TextareaHTMLAttributes< HTMLTextAreaElement >, HTMLTextAreaElement >;

type TextboxProps = InputProps | TextAreaProps;

function Textbox( { className, title, inlineLabel, icon, onIconClick, iconDisabled, ...props }: TextboxProps ) {

	return (
		<label
			className={ clsx(
				'rounded-lg mt-1.25 relative inline-block bg-white dark:bg-outer-space',
				className
			) }
		>
			{ props.textArea ? (
				<textarea
					className={ clsx(
						'-mb-1.25 w-full p-5 border border-[#D2D2D2] rounded-lg text-[#707070] dark:text-white disabled:bg-[rgba(0,0,0,0.05)] peer focus-visible:outline-[#A8A8A8] focus-visible:outline'
					) }
					placeholder=''
					{ ...props }
				/>
			) : (
				<input
					className={ clsx(
						'w-full border border-[#D2D2D2] rounded-lg text-[#707070] dark:text-white disabled:bg-[rgba(0,0,0,0.05)] peer focus-visible:outline-[#A8A8A8] focus-visible:outline',
						inlineLabel ? 'p-5' : 'p-2.5'
					) }
					placeholder=''
					{ ...props }
				/>
			) }
			<span
				className={ clsx(
					inlineLabel
						? 'top-4.5 peer-focus:top-0.5! peer-not-placeholder-shown:top-0.5! peer-focus:text-[12px] peer-not-placeholder-shown:text-[12px]'
						: 'top-2.5 peer-focus:-top-3.5! peer-not-placeholder-shown:-top-3.5! peer-focus:text-sm peer-not-placeholder-shown:text-sm',
					`transition-all duration-200 absolute block
					left-4
					leading-6
					font-normal
					opacity-35
					px-0
					bg-[linear-gradient(to_bottom,rgba(255,255,255,0.25)_0%,rgba(255,255,255,0.25)_52%,transparent_52%,transparent_100%)]

					peer-focus:opacity-100
					peer-focus:px-0.5
					peer-focus:font-bold
					
					peer-focus:text-blue
					dark:peer-focus:text-white

					peer-not-placeholder-shown:opacity-100
					peer-not-placeholder-shown:px-0.5
					peer-not-placeholder-shown:font-bold
					
					peer-not-placeholder-shown:text-blue
					dark:peer-not-placeholder-shown:text-white`
				) }
			>
				{ title }
			</span>
			{ icon && (
				<span
					onClick={ !iconDisabled ? onIconClick : undefined }
					className={ clsx(
						'absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center justify-center',
						!iconDisabled && 'cursor-pointer'
					) }
				>
					{ icon }
				</span>
			) }
		</label>
	);

}

export default Textbox;