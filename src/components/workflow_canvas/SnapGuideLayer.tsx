import type { SnapGuide } from '#/server/Workflows/utilities';
import Konva from 'konva';
import { useEffect, useImperativeHandle, useRef, type Ref } from 'react';
import { Layer } from 'react-konva';

export type SnapGuideLayerHandle = {
	show: ( guides: SnapGuide[] ) => void;
	clear: () => void;
};

const GUIDE_COLOR = '#008000';

/**
 * A non-interactive layer above the workflow that draws the green alignment
 * guides. Guides change on every drag frame, so they are drawn directly with
 * Konva (a small pool of reused lines) instead of through React state: a drag
 * never re-renders any React component, and only this layer is redrawn, and
 * only when the guides actually change.
 */
function SnapGuideLayer( { ref }: { ref?: Ref< SnapGuideLayerHandle > } ) {

	const layerRef = useRef< Konva.Layer >( null );
	const lines = useRef< Konva.Line[] >( [] );
	const lastKey = useRef( '' );

	useImperativeHandle( ref, () => {

		const show = ( guides: SnapGuide[] ) => {

			const layer = layerRef.current;

			if ( !layer )
				return;

			const key = guides.map( ( { from, to } ) => `${ from.x },${ from.y },${ to.x },${ to.y }` ).join( ';' );

			if ( key === lastKey.current )
				return;

			lastKey.current = key;

			guides.forEach( ( { from, to }, i ) => {
				let line = lines.current[ i ];

				if ( !line ) {
					line = new Konva.Line( {
						stroke: GUIDE_COLOR,
						strokeWidth: 2,
						listening: false,
						perfectDrawEnabled: false
					} );
					layer.add( line );
					lines.current.push( line );
				}

				line.points( [ from.x, from.y, to.x, to.y ] );
				line.visible( true );
			} );

			for ( let i = guides.length; i < lines.current.length; i++ )
				lines.current[ i ].visible( false );

			layer.batchDraw();

		};

		return { show, clear: () => show( [] ) };

	}, [] );

	useEffect( () => () => {
		lines.current.forEach( ( line ) => line.destroy() );
		lines.current = [];
	}, [] );

	// React renders no children here; the guide lines are managed above.
	return <Layer ref={ layerRef } listening={ false } />;

}

export default SnapGuideLayer;