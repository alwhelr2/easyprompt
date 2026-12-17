import { useLocation, useHydrated } from '@tanstack/react-router';
import { createContext, use, useEffect, useRef, useState, type FC, type PropsWithChildren } from 'react';
import { createPortal } from 'react-dom';

interface ModalRequest {
	id: number;
	Component: FC< any >;
	props: any;
	resolve: ( value: any ) => void;
	reject: ( reason?: any ) => void;
}

interface ModalContextValue {
	openModal: < T >( Component: FC< any >, props?: Record< string, any > ) => Promise< T >;
}

const ModalContext = createContext< ModalContextValue | null >( null );

export const useModal = () => {
	const ctx = use( ModalContext );
	if ( !ctx ) throw new Error( 'useModal must be used inside ModalProvider!' );
	return ctx.openModal;
};

const ModalDialog: FC< PropsWithChildren< {
	onClose: () => void;
} > > = ( { children, onClose } ) => {

	const dialogRef = useRef< HTMLDialogElement >( null );

	useEffect( () => {

		const dialog = dialogRef.current;

		if ( dialog && !dialog.open ) dialog.showModal();

		return () => {
			if ( dialog?.open )
				dialog.close();
		};

	}, [] );

	return (
		<dialog
			className='[&_>div>div]:last-of-type:p-4 dialog backdrop:bg-black backdrop:opacity-50 -translate-y-1/2 absolute mx-auto bg-transparent focus-visible:outline-0 animate-fade-in'
			ref={ dialogRef }
			onCancel={ ( event ) => {
				event.preventDefault();
				onClose();
			} }
			onClick={ ( event ) => {
				if ( event.target === event.currentTarget )
					onClose();
			} }
		>
			{ children }
		</dialog>
	);

};

export const ModalProvider: FC< PropsWithChildren > = ( { children } ) => {

	const [ modals, setModals ] = useState< ModalRequest[] >( [] );
	const { pathname } = useLocation();
	const hydrated = useHydrated();

	useEffect( () => {
		if ( modals.length > 0 ) setModals( [] );
	}, [ pathname ] );

	const openModal = < T, >( Component: FC< any >, props: Record< string, any > = {} ): Promise< T > =>
		new Promise< T >( ( resolve, reject ) => {
			setModals( ( prevModals ) => [
				...prevModals, {
				id: Date.now() + Math.random(),
				Component,
				props,
				resolve,
				reject
			} ] );
		} );

	const closeModal = ( id: number, result?: any, isReject?: boolean ) => {
		setModals( ( prevModals ) => {
			const modal = prevModals.find( ( m ) => m.id === id );
			if ( !modal ) return prevModals;

			if ( isReject ) modal.reject( result );
			else modal.resolve( result );

			return prevModals.filter( ( m ) => m.id !== id );
		} );
	};

	return (
		<ModalContext.Provider value={ { openModal } }>
			{ children }
			{ hydrated &&
				createPortal(
					modals.map( ( { id, Component, props } ) => {

						const modal = (
							<Component
								{ ...props }
								close={ ( value: any ) => closeModal( id, value ) }
								cancel={ ( reason?: any ) => closeModal( id, reason, true ) }
							/>
						);

						return (
							<ModalDialog
								key={ id }
								onClose={ () => closeModal( id ) }
							>
								{ modal }
							</ModalDialog>
						);
 					} ),
					document.body
				) }
		</ModalContext.Provider>
	);

};