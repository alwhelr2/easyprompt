import type Konva from 'konva';
import type { KonvaEventObject, NodeConfig, Node } from 'konva/lib/Node';
import { useState, type CSSProperties, useRef, type Dispatch, type SetStateAction, useEffect } from 'react';
import { Stage, Layer } from 'react-konva';
import WorkflowPath from './WorkflowPath';
import type { Workflow } from '#/server/AI/schemas';
import WorkflowStatus from './WorkflowStatus';

type WorkflowCanvasProps = Workflow & {
	setWorkflowState?: Dispatch< SetStateAction< Workflow > >;
	defaultScale?: number;
};

function WorkflowCanvas( { setWorkflowState, statusPaths, statuses }: WorkflowCanvasProps ) {

	const scaleBy = 1.05;
	const [ cursor, setCursor ] = useState< CSSProperties[ 'cursor' ] >( 'default' );
	const containerRef = useRef< HTMLDivElement >( null );
    const [ size, setStageSize ] = useState( { width: 0, height: 0 } );
	const [ { scale, ...transform }, setTransform ] = useState( { x: 0, y: 0, scale: 1 } );
	const stageRef = useRef< Konva.Stage >( null );
	const layerRef = useRef< Konva.Layer >( null );

	useEffect( () => {

		const el = containerRef.current;
		if ( !el ) return;

		const updateSize = () => {

			setStageSize( {
				width: el.clientWidth,
				height: el.clientHeight
			} );

		};

		updateSize();

		const observer = new ResizeObserver( updateSize );
		observer.observe( el );

		return () => observer.disconnect();

	}, [] );

	useEffect( () => {
		const layer = layerRef.current;
		if ( !layer || size.width === 0 || size.height === 0 )
			return;

		// Get bounding box of all shapes relative to the layer
		const box = layer.getClientRect( { relativeTo: layer } );
		if ( box.width === 0 || box.height === 0 )
			return;

		const padding = 40;
		const scaleX = ( size.width - padding * 2 ) / box.width;
		const scaleY = ( size.height - padding * 2 ) / box.height;
		const scale = Math.min( scaleX, scaleY, 1 ); // Remove `, 1` if you want small objects to zoom in

		// Center the bounding box inside the Stage
		const x = ( size.width - box.width * scale ) / 2 - box.x * scale;
		const y = ( size.height - box.height * scale ) / 2 - box.y * scale;

		setTransform( { x, y, scale } );
	}, [ size, statuses.length ] ); 
	
	const onDragMove = ( { target }: KonvaEventObject< DragEvent, Node< NodeConfig > > ) => {

		setWorkflowState?.( ( { statuses: prevStatuses, ...rest } ) => ( {
			...rest,
			statuses: prevStatuses.map( ( status ) => status.statusId === target.id() ? Object.assign( {}, status, {
				xPos: target.x(),
				yPos: target.y()
			} ) : status )
		} ) );

	};

	return (
		<div
			style={ { width: '100%', height: '100%' } }
			ref={ containerRef }
		>
			<Stage
				{ ...size }
				{ ...transform }
				scaleX={ scale }
				scaleY={ scale }
				style={ { cursor } }
				draggable
				ref={ stageRef }
				onWheel={ ( e ) => {

					e.evt.preventDefault();
					const stage = stageRef.current;
					if ( !stage ) return;
					const oldScale = stage.scaleX();
					const pointer = stage.getPointerPosition();
					if ( !pointer ) return;
					const mousePointTo = {
						x: ( pointer.x - stage.x() ) / oldScale,
						y: ( pointer.y - stage.y() ) / oldScale
					};
					let direction = e.evt.deltaY > 0 ? -1 : 1;
					if ( e.evt.ctrlKey ) direction = -direction;
					let newScale = direction > 0 ? oldScale * scaleBy : oldScale / scaleBy;
					newScale = Math.max( -.1, Math.min( 10, newScale ) );
					setTransform( {
						x: pointer.x - mousePointTo.x * newScale,
						y: pointer.y - mousePointTo.y * newScale,
						scale: newScale
					} );

				} }
			>
				<Layer
					ref={ layerRef }
				>
					{ statuses.map( ( status ) => (
						<WorkflowStatus
							key={ status.statusId }
							onDragMove={ onDragMove }
							{ ...status }
						/>
					) ) }
					{ statusPaths.map( ( statusPath ) => (
						<WorkflowPath
							key={ statusPath.id }
							{ ...statusPath }
							statuses={ statuses }
							onClick={ ( points ) => {
								const mousePos = stageRef.current?.getPointerPosition();
								if ( !mousePos ) return;
								const { x: clickX, y: clickY } = mousePos;
								let closestIndex = 0;
								let minDistance = Infinity;

								for ( let i = 0; i <= points.length - 4; i += 2 ) {

									const segmentStartX = points[ i ];
									const segmentStartY = points[ i + 1 ];
									const segmentEndX = points[ i + 2 ];
									const segmentEndY = points[ i + 3 ];

									const lineLength = Math.hypot( segmentEndX - segmentStartX, segmentEndY - segmentStartY );
									const projection = (
										( ( clickX - segmentStartX ) * ( segmentEndX - segmentStartX ) + 
										( clickY - segmentStartY ) * ( segmentEndY - segmentStartY ) ) / Math.pow( lineLength, 2 )
									);

									const closestX = segmentStartX + projection * ( segmentEndX - segmentStartX );
									const closestY = segmentStartY + projection * ( segmentEndY - segmentStartY );

									const distance = Math.hypot( closestX - clickX, closestY - clickY );

									if ( distance < minDistance ) {
										minDistance = distance;
										closestIndex = i + 2;
									}

								}

								if ( minDistance < 10 ) {
									const newPoints = [ ...points ];
									newPoints.splice( closestIndex, 0, clickX, clickY );
									const newBreakPoints = newPoints.reduce( ( acc, value, index ) => {
										if ( index % 2 === 0 ) acc.push( `${ value }` );
										else acc[ acc.length - 1 ] += `,${ value }`;
										return acc;
									}, [] as string[] ).join( ' ' );
									setWorkflowState?.( ( { statusPaths, ...rest } ) => ( {
										...rest,
										statusPaths: statusPaths.map( ( sp ) => sp.id === statusPath.id ? {
											...statusPath,
											breakPoints: newBreakPoints
										} : statusPath )
									} ) );
								}
							} }
							setCursor={ setCursor }
						/>
					) ) }
				</Layer>
			</Stage>
		</div>
	);

}

export default WorkflowCanvas;