import { useEffect, useRef } from 'react';

type UseClickOutside = {
	enabled?: boolean;
	onClickOutside: ( event: PointerEvent ) => void;
};

export function useClickOutside< T extends HTMLElement = HTMLElement >( {
	enabled = true,
	onClickOutside
}: UseClickOutside ) {

	const ref = useRef< T >( null );

	useEffect( () => {
		if ( !enabled ) return;

		const handlePointerDown = ( event: PointerEvent ) => {
			if ( ref.current && !ref.current.contains( event.target as Node ) ) onClickOutside( event );
		};

		document.addEventListener( 'pointerdown', handlePointerDown );
		return () => {
			document.removeEventListener( 'pointerdown', handlePointerDown );
		};
	}, [ onClickOutside, enabled ] );

	return ref;

}