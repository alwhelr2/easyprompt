import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import NCMenu from '../layout/NCMenu';
import { useRouterState } from '@tanstack/react-router';

const AppMenu = () => {

	const popoverRef = useRef< HTMLMenuElement >( null );

	const location = useRouterState( {
        select: ( state ) => state.location.pathname
    } );

    useEffect( () => {
        popoverRef.current?.hidePopover();
    }, [ location ] );

	return (
		<menu ref={ popoverRef } popover='auto' id='app-menu' className='*:[#ncMenu]:mx-auto opacity-0 [#app-menu:popover-open]:opacity-100 starting:[#app-menu:popover-open]:opacity-0 transition-[opacity,display,overlay] transition-discrete absolute top-0 duration-200 ease-in-out overflow-auto w-[90vw] h-full min-h-screen bg-[#D9D9D9] z-10 p-2 sm:p-5 m-auto left-1/2 -translate-x-1/2'>
			<X onClick={ () => popoverRef.current?.hidePopover() } className='stroke-black cursor-pointer' size={ 16 } />
			<NCMenu />
		</menu>
	);

};

export default AppMenu;