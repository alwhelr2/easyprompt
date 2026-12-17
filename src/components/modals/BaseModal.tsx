import type { PropsWithChildren } from 'react';
import { useClickOutside } from '@/hooks/useClickOutside';

type BaseModalProps = {
	modalHeader?: string;
	cancel: () => void;
};

function BaseModal( { children, cancel }: PropsWithChildren< BaseModalProps > ) {

	const menuRef = useClickOutside< HTMLDivElement >( {
		onClickOutside: cancel
	} );

	return (
		<div
			ref={ menuRef }
			className='dialog flex flex-col bg-white bg-clip-padding transition-opacity top-1/2 duration-200 ease-in-out overflow-auto absolute border rounded-[.3rem] border-[rgba(0,0,0,.2)] z-10 m-auto left-1/2 -translate-x-1/2'
		>
			{ children }
		</div>
	);

}

export default BaseModal;