import { useRouterState } from '@tanstack/react-router';
import { useState, useEffect } from 'react';

export function useDelayedNavigationLoading( delay = 350 ) {

    const isNavigating = useRouterState( {
        select: ( state ) => state.status === 'pending',
    } );

    const [ showLoading, setShowLoading ] = useState( false );

    useEffect( () => {

        if ( !isNavigating ) {

            setShowLoading( false );
            return;

        }

        const timeout = setTimeout( () => {

            setShowLoading( true );

        }, delay );

        return () => {

			clearTimeout( timeout );

		};

    }, [ isNavigating, delay ] );

    return showLoading;

}