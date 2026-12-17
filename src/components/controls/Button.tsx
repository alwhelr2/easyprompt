import clsx from 'clsx';
import { type ButtonHTMLAttributes } from 'react';
import { tv } from 'tailwind-variants';

type ButtonProps = ButtonHTMLAttributes< HTMLButtonElement > & {
	buttonType?: 'cyan' | 'white' | 'gray';
};

function Button( { buttonType = 'cyan', type = 'button', className, ...rest }: ButtonProps ) {

	return <button className={ clsx( buttonStyles( { buttonType } ), className ) } type={ type } { ...rest } />;

}

const buttonStyles = tv( {
	base: 'text-white inline-block py-1.5 px-3 rounded-sm not-disabled:cursor-pointer not-disabled:hover:opacity-75 not-disabled:active:brightness-75 select-none',
	variants: {
		buttonType: {
			cyan: 'bg-cyan border-cyan not-disabled:focus:shadow-[0_0_0_.25rem_rgba(23,162,184,.5)]',
			white: 'bg-white border text-black not-disabled:focus:shadow-[0_0_0_.25rem_rgba(0,0,0,.5)] hover:bg-[lightgray]',
			gray: 'bg-[rgb(228,228,228)] text-[rgb(99,106,104)]'
		}
	}
} );

export default Button;