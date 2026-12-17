// import type { ConnectionPosition, RenderEdge } from '#/server/AI/types';
// import { snapOnDrag } from '#/server/AI/utilities';
// import { buildEdgePath, getBreakpointHandles, snapToTargets, type SnapGuide } from '#/server/Workflows/utilities';
// import type Konva from 'konva';
// import { useCallback, useRef, useState } from 'react';
// import { Circle, Group, Path } from 'react-konva';

// type WorkflowPathProps = {
// 	onClick?: ( points: number[] ) => void;
// 	setCursor: ( cursor: string ) => void;
// 	edge: RenderEdge;
// 	onBreakpointChange: (
//         edgeId: string,
//         pointIndex: number,
//         point: ConnectionPosition
//     ) => void;
// 	registerPath: ( path: Konva.Path | null ) => void;
// 	/** Called while a breakpoint is dragged with the alignment guides to draw (empty to clear). */
// 	onSnapGuidesChange?: ( guides: SnapGuide[] ) => void;
// 	/** Called with the (snapped) breakpoint position on every drag move. */
// 	onBreakpointDragMove?: ( point: ConnectionPosition ) => void;
// };

// function WorkflowPath( { edge: { color, d, points, id, to, toSide }, setCursor, onBreakpointChange, registerPath, onSnapGuidesChange, onBreakpointDragMove }: WorkflowPathProps ) {

// 	const breakpointHandles = getBreakpointHandles( points );
// 	const pathRef = useRef< Konva.Path >( null );
// 	const setPathRef = useCallback( ( path: Konva.Path | null ) => {
// 		pathRef.current = path;
// 		registerPath( path );
// 	}, [ registerPath ] );
// 	const dragOrigins = useRef(
// 		new Map< number, {
// 			handle: ConnectionPosition;
// 			breakpoint: ConnectionPosition;
// 		} >()
// 	);
// 	const [ bPointOpacity, setBPointOpacity ] = useState( breakpointHandles.map( () => 0 ) );

// 	return (
// 		<Group>
// 			<Path
// 				ref={ setPathRef }
// 				data={ d }
// 				strokeWidth={ 2 }
// 				stroke={ color ?? 'black' }
// 				shadowEnabled
// 				shadowColor={ '#CCC' }
// 				shadowBlur={ 2 }
// 				shadowOffset={ { x: 0, y: 0 } }
// 				// onClick={ () => onClick?.( points ) }
// 			/>
// 			{ breakpointHandles.map( ( { x, y }, i ) => {

// 				const pointIndex = i + 1;

// 				return (
// 					<Circle
// 						key={ `${ id }_${ i }` }
// 						opacity={ bPointOpacity[ i ] }
// 						onMouseEnter={ () => {
// 							setBPointOpacity( ( prevOpacity ) => prevOpacity.map( ( _, j ) => i === j ? .3 : 0 ) );
// 							setCursor( 'move' );
// 						} }
// 						onMouseLeave={ () => {
// 							setBPointOpacity( ( prevOpacity ) => prevOpacity.map( ( _, j ) => i === j ? 0 : 0 ) );
// 							setCursor( 'default' );
// 						} }
// 						onDragStart={ () => {
// 							dragOrigins.current.set( pointIndex, {
// 								handle: { x, y },
// 								breakpoint: points[ pointIndex ]
// 							} );
// 							setCursor( 'grabbing' );
// 						} }
// 						onDragMove={ ( e ) => {
// 							const origin = dragOrigins.current.get( pointIndex );

// 							if ( !origin )
// 								return;
// 							snapOnDrag( e );

// 							const target = e.target;

// 							const rawPoint = {
// 								x: origin.breakpoint.x + target.x() - origin.handle.x,
// 								y: origin.breakpoint.y + target.y() - origin.handle.y
// 							};

// 							// Snap to the other points of this same path (including its
// 							// start and end connection points). Hold Alt to drag freely.
// 							const { position: point, guides } = e.evt.altKey
// 								? { position: rawPoint, guides: [] }
// 								: snapToTargets( rawPoint, points.filter( ( _, j ) => j !== pointIndex ) );

// 							// Move the handle so it stays in step with the snapped point.
// 							target.position( {
// 								x: origin.handle.x + point.x - origin.breakpoint.x,
// 								y: origin.handle.y + point.y - origin.breakpoint.y
// 							} );
// 							onSnapGuidesChange?.( guides );
// 							onBreakpointDragMove?.( point );

// 							// Update the Konva path directly.
// 							pathRef.current?.data(
// 								buildEdgePath( points.map( ( p, i ) =>
// 									i === pointIndex ? point : p
// 								), to, toSide )
// 							);
// 						} }
// 						onDragEnd={ ( e ) => {
// 							const origin = dragOrigins.current.get( pointIndex );

// 							if ( !origin )
// 								return;

// 							const target = e.target;

// 							onBreakpointChange(
// 								id,
// 								pointIndex,
// 								{
// 									x: origin.breakpoint.x + target.x() - origin.handle.x,
// 									y: origin.breakpoint.y + target.y() - origin.handle.y
// 								}
// 							);

// 							dragOrigins.current.delete( pointIndex );
// 							onSnapGuidesChange?.( [] );
// 							setCursor( 'default' );
// 						} }
// 						fill='rgb(180,0,60)'
// 						x={ x }
// 						y={ y }
// 						radius={ 6 }
// 						draggable
// 					/>
// 				);

// 			} ) }
// 		</Group>
// 	);

// }

// export default WorkflowPath;
import type { ConnectionPosition, RenderEdge } from '#/server/AI/types';
import { snapOnDrag } from '#/server/AI/utilities';
import { buildEdgePath, getBreakpointHandles, snapToTargets, type SnapGuide } from '#/server/Workflows/utilities';
import type Konva from 'konva';
import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { Circle, Group, Path } from 'react-konva';

type WorkflowPathProps = {
	onClick?: ( points: number[] ) => void;
	setCursor: ( cursor: string ) => void;
	edge: RenderEdge;
	onBreakpointChange: (
        edgeId: string,
        pointIndex: number,
        point: ConnectionPosition
    ) => void;
	registerPath: ( path: Konva.Path | null ) => void;
	/** Called while a breakpoint is dragged with the alignment guides to draw (empty to clear). */
	onSnapGuidesChange?: ( guides: SnapGuide[] ) => void;
	/** Called with the (snapped) breakpoint position on every drag move. */
	onBreakpointDragMove?: ( point: ConnectionPosition ) => void;
	/** Called when the path is pressed, to insert a new point at `pointIndex`. */
	onBreakpointAdd?: (
		edgeId: string,
		pointIndex: number,
		point: ConnectionPosition
	) => void;
};

/** Squared distance from p to the segment a–b. */
function distanceToSegmentSq( p: ConnectionPosition, a: ConnectionPosition, b: ConnectionPosition ) {
	const dx = b.x - a.x;
	const dy = b.y - a.y;
	const lengthSq = dx * dx + dy * dy;
	const t = lengthSq === 0 ? 0 : Math.max( 0, Math.min( 1, ( ( p.x - a.x ) * dx + ( p.y - a.y ) * dy ) / lengthSq ) );
	const x = a.x + t * dx - p.x;
	const y = a.y + t * dy - p.y;
	return x * x + y * y;
}

/** Index in `points` at which a point near `p` should be inserted (after the closest segment's start). */
function insertionIndex( points: ConnectionPosition[], p: ConnectionPosition ) {
	let best = 1;
	let bestDistance = Infinity;
	for ( let i = 0; i < points.length - 1; i++ ) {
		const distance = distanceToSegmentSq( p, points[ i ], points[ i + 1 ] );
		if ( distance < bestDistance ) {
			bestDistance = distance;
			best = i + 1;
		}
	}
	return best;
}

function WorkflowPath( { edge: { color, d, points, id, to, toSide }, setCursor, onBreakpointChange, registerPath, onSnapGuidesChange, onBreakpointDragMove, onBreakpointAdd }: WorkflowPathProps ) {

	const breakpointHandles = getBreakpointHandles( points );
	const pathRef = useRef< Konva.Path >( null );
	const setPathRef = useCallback( ( path: Konva.Path | null ) => {
		pathRef.current = path;
		registerPath( path );
	}, [ registerPath ] );
	const dragOrigins = useRef(
		new Map< number, {
			handle: ConnectionPosition;
			breakpoint: ConnectionPosition;
		} >()
	);
	// Which handle is shown (they are invisible until hovered). A single index,
	// rather than an array per handle, stays correct when points are added.
	const [ hoveredHandle, setHoveredHandle ] = useState< number | null >( null );
	const handleRefs = useRef( new Map< number, Konva.Circle >() );
	const [ pathHovered, setPathHovered ] = useState( false );
	const [ draggingHandle, setDraggingHandle ] = useState< number | null >( null );
	const highlighted = pathHovered || !!hoveredHandle || !!draggingHandle;
	/** Handle index of a just-added breakpoint that should start dragging once it mounts. */
	const pendingDrag = useRef< number | null >( null );
	const pointerIsDown = useRef( false );

	// Once a just-added breakpoint's handle exists, carry on the press as a drag.
	useLayoutEffect( () => {
		const handleIndex = pendingDrag.current;

		if ( handleIndex === null )
			return;

		const handle = handleRefs.current.get( handleIndex );

		if ( !handle )
			return;

		pendingDrag.current = null;
		setHoveredHandle( handleIndex );

		// A quick click (already released) just places the breakpoint.
		if ( pointerIsDown.current )
			handle.startDrag();
	}, [ points ] );

	return (
		<Group>
			<Path
				ref={ setPathRef }
				data={ d }
				strokeWidth={ 2 }
				stroke={ highlighted ? 'firebrick' : color ?? 'black' }
				// A 2px line is hard to hit, so accept presses a little either side of it.
				hitStrokeWidth={ 12 }
				onMouseEnter={ () => setPathHovered( true ) }
				onMouseLeave={ () => setPathHovered( false ) }
				onPointerDown={ ( e ) => {
					if ( !onBreakpointAdd || e.evt.button !== 0 )
						return;

					const point = pathRef.current?.getRelativePointerPosition();

					if ( !point )
						return;

					e.cancelBubble = true;

					pointerIsDown.current = true;
					window.addEventListener( 'pointerup', () => {
						pointerIsDown.current = false;
					}, { once: true } );

					const pointIndex = insertionIndex( points, point );

					// Handles are only for interior points, so handle i is point i + 1.
					pendingDrag.current = pointIndex - 1;
					onBreakpointAdd( id, pointIndex, { x: point.x, y: point.y } );
				} }
				// onClick={ () => onClick?.( points ) }
			/>
			{ breakpointHandles.map( ( { x, y }, i ) => {

				const pointIndex = i + 1;

				return (
					<Circle
						key={ `${ id }_${ i }` }
						ref={ ( circle ) => {
							if ( circle )
								handleRefs.current.set( i, circle );
							else if ( handleRefs.current.get( i ) )
								handleRefs.current.delete( i );
						} }
						opacity={ hoveredHandle === i || draggingHandle === i ? .3 : 0 }
						onMouseEnter={ () => {
							setHoveredHandle( i );
							setCursor( 'move' );
						} }
						onMouseLeave={ () => {
							setHoveredHandle( ( prev ) => ( prev === i ? null : prev ) );
							setCursor( 'default' );
						} }
						onDragStart={ () => {
							dragOrigins.current.set( pointIndex, {
								handle: { x, y },
								breakpoint: points[ pointIndex ]
							} );
							setDraggingHandle( i );
							setCursor( 'move' );
						} }
						onDragMove={ ( e ) => {
							const origin = dragOrigins.current.get( pointIndex );

							if ( !origin )
								return;
							snapOnDrag( e );

							const target = e.target;

							const rawPoint = {
								x: origin.breakpoint.x + target.x() - origin.handle.x,
								y: origin.breakpoint.y + target.y() - origin.handle.y
							};

							// Snap to the other points of this same path (including its
							// start and end connection points). Hold Alt to drag freely.
							const { position: point, guides } = e.evt.altKey
								? { position: rawPoint, guides: [] }
								: snapToTargets( rawPoint, points.filter( ( _, j ) => j !== pointIndex ) );

							// Move the handle so it stays in step with the snapped point.
							target.position( {
								x: origin.handle.x + point.x - origin.breakpoint.x,
								y: origin.handle.y + point.y - origin.breakpoint.y
							} );
							onSnapGuidesChange?.( guides );
							onBreakpointDragMove?.( point );

							// Update the Konva path directly.
							pathRef.current?.data(
								buildEdgePath( points.map( ( p, i ) =>
									i === pointIndex ? point : p
								), to, toSide )
							);
						} }
						onDragEnd={ ( e ) => {
							const origin = dragOrigins.current.get( pointIndex );

							if ( !origin )
								return;

							const target = e.target;

							onBreakpointChange(
								id,
								pointIndex,
								{
									x: origin.breakpoint.x + target.x() - origin.handle.x,
									y: origin.breakpoint.y + target.y() - origin.handle.y
								}
							);

							dragOrigins.current.delete( pointIndex );
							onSnapGuidesChange?.( [] );
							setDraggingHandle( null );
							setCursor( 'default' );
						} }
						fill='rgb(180,0,60)'
						x={ x }
						y={ y }
						radius={ 6 }
						draggable
					/>
				);

			} ) }
		</Group>
	);

}

export default WorkflowPath;