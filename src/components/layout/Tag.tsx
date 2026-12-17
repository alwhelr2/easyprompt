import clsx from 'clsx';
import type { HTMLAttributes } from 'react';
import { tv, type VariantProps } from 'tailwind-variants';

type TagProps = HTMLAttributes< HTMLSpanElement > & VariantProps< typeof tagStyles >;

function Tag( { children, className, tagColor, ...props }: TagProps ) {

	return (
		<span className={ clsx( tagStyles( { tagColor } ), className ) } { ...props }>
			{ children }
		</span>
	);

}

const tagStyles = tv( {
	base: 'border text-xs leading-normal text-center inline-block',
	variants: {
		tagColor: {
			Gray: 'bg-[#E9ECEF] border border-[#CED4DA] text-[#212529] rounded text-base px-3 py-1.5',
			Red: 'bg-[#D32F2F] border border-[#D32F2F] text-white shadow-[0px_0px_3px_#691E1E] rounded-[10px] text-xs',
			Blue: 'bg-cyan border border-cyan text-white shadow-[0px_0px_3px_#0F6C7B] rounded-[10px] text-xs'
		}
	},
	defaultVariants: {
		tagColor: 'Gray'
	}
} );

export default Tag;