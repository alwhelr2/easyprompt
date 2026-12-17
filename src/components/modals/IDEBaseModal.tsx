import { useClickOutside } from '@/hooks/useClickOutside';
import type { PropsWithChildren } from 'react';

type IDEBaseModalProps = {
	modalHeader?: string;
	cancel: () => void;
};

function IDEBaseModal( { modalHeader, children, cancel }: PropsWithChildren< IDEBaseModalProps > ) {

	const menuRef = useClickOutside< HTMLDivElement >( {
		onClickOutside: cancel
	} );

	return (
		<div
			ref={ menuRef }
			className='
				flex flex-col z-10
				bg-white border-[rgba(0,0,0,.2)] border rounded-[.3rem]
				bg-clip-padding w-150 overflow-hidden'//, '[&_div]:last-of-type:h-92.5'
		>
			<div className='bg-[#293042] text-white font-semibold flex items-center justify-center p-4'>
				{ modalHeader }
			</div>
			<div className='overflow-hidden *:flex *:flex-col *:max-h-full'>
				{ children }
			</div>
		</div>
	);

}

export default IDEBaseModal;