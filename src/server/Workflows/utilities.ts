import Konva from 'konva';
import type { RenderNode, ConnectionPosition, ConnectionPositions, RenderWorkflow, RenderEdge, WorkflowState } from '../AI/types';

export function getConnectionPoint(
    node: RenderNode,
    side: string,
    index: number
): ConnectionPosition {

    const position =
        side === '0' ? node.connectionPositions.top :
        side === '1' ? node.connectionPositions.right[ Math.min( index, node.connectionPositions.right.length - 1 ) ] :
        side === '2' ? node.connectionPositions.bottom[ Math.min( index, node.connectionPositions.bottom.length - 1 ) ] :
        node.connectionPositions.left;

    return {
        x: ( node.xPos ?? 0 ) + position.x,
        y: ( node.yPos ?? 0 ) + position.y
    };
};

function parseCoordinates( value: string ): ConnectionPosition[] {
	if ( !value )
		return [];

	return value.split( ' ' ).map( ( coordinate ) => {
		const [ x, y ] = coordinate.split( ',' ).map( Number );
		return { x, y };
	} );
};

const calculateConnectionPositions = (
	size: { width: number; height: number },
	rightCount: number,
	bottomCount: number
): ConnectionPositions => {
	const right: ConnectionPosition[] = [];
	const bottom: ConnectionPosition[] = [];

	const distribute = ( length: number, count: number ) => {
		const units = length / 5;
		const remainder = units % ( count + 1 );
		const spacing = ( units - remainder ) / ( count + 1 );

		return Array.from( { length: count }, ( _, index ) => {
			let position = spacing * ( index + 1 );

			if ( remainder > 0 ) {
				if ( index >= Math.floor( count / 2 ) )
					position += remainder / 2;

				if ( index >= Math.ceil( count / 2 ) )
					position += remainder / 2;
			}

			return position * 5;
		} );
	};

	distribute( size.height, rightCount ).forEach( ( y ) => right.push( { x: size.width, y } ) );
	distribute( size.width, bottomCount ).forEach( ( x ) => bottom.push( { x, y: size.height } ) );

	return {
		top: { x: size.width / 2, y: 0 },
		left: { x: 0, y: size.height / 2 },
		right,
		bottom
	};
};

const CORNER_RADIUS = 8;

/** Keep the stored end point if it still touches the target side; otherwise snap to that side's midpoint. */
function resolveEnd( end: ConnectionPosition, node: {
	xPos: number | null;
	yPos: number | null;
	width: number;
	height: number;
}, side: string ): ConnectionPosition {
	const { width: w, height: h } = node;
	const left = node.xPos ?? 0;
	const top = node.yPos ?? 0;
	const right = left + w;
	const bottom = top + h;
	const horizontal = side === '0' || side === '2';

	if ( horizontal ) {
		const y = side === '0' ? top : bottom;
		const onEdge = end.y === y && end.x >= left && end.x <= right;
		return onEdge ? end : { x: left + w / 2, y };
	}

	const x = side === '1' ? right : left;
	const onEdge = end.x === x && end.y >= top && end.y <= bottom;
	return onEdge ? end : { x, y: top + h / 2 };
};

/** Move from `from` toward `to` by `distance`. */
function toward( from: ConnectionPosition, to: ConnectionPosition, distance: number ): ConnectionPosition {
	const length = Math.hypot( to.x - from.x, to.y - from.y );
	if ( length === 0 )
		return from;
	const t = distance / length;
	return { x: from.x + ( to.x - from.x ) * t, y: from.y + ( to.y - from.y ) * t };
};

export function getBreakpointHandles(
    points: ConnectionPosition[],
    radius = CORNER_RADIUS
): ConnectionPosition[] {

    return points.slice( 1, -1 ).map( ( corner, index ) => {

        const prev = points[ index ];
        const next = points[ index + 2 ];

        const r = Math.min(
            radius,
            Math.hypot( corner.x - prev.x, corner.y - prev.y ) / 2,
            Math.hypot( next.x - corner.x, next.y - corner.y ) / 2
        );

        const start = toward( corner, prev, r );
        const end = toward( corner, next, r );

        return {
            x: ( start.x + 2 * corner.x + end.x ) / 4,
            y: ( start.y + 2 * corner.y + end.y ) / 4
        };

    } );

}

const fmt = ( p: ConnectionPosition ) => `${ +p.x.toFixed( 3 ) } ${ +p.y.toFixed( 3 ) }`;

/** Polyline with each interior vertex replaced by a quadratic curve. */
function roundedPath( points: ConnectionPosition[], radius = CORNER_RADIUS ): string {
	const d = [ `M ${ fmt( points[ 0 ] ) }` ];

	for ( let i = 1; i < points.length - 1; i++ ) {
		const prev = points[ i - 1 ];
		const corner = points[ i ];
		const next = points[ i + 1 ];
		// Never consume more than half of either adjoining segment
		const r = Math.min(
			radius,
			Math.hypot( corner.x - prev.x, corner.y - prev.y ) / 2,
			Math.hypot( next.x - corner.x, next.y - corner.y ) / 2,
		);
		d.push( `L ${ fmt( toward( corner, prev, r ) ) }` );
		d.push( `Q ${ fmt( corner ) } ${ fmt( toward( corner, next, r ) ) }` );
	}

	d.push( `L ${ fmt( points[ points.length - 1 ] ) }` );
	return d.join( ' ' );
};

const calculateNodeSize = ( {
	titleWidth,
	bottomConnections,
	rightConnections
}: {
	titleWidth: number;
	bottomConnections: number;
	rightConnections: number;
} ) => {

	const width = Math.max(
        ( bottomConnections * 20 ) + 20,
        Math.ceil( titleWidth + 60 ),
        190
    );

    const height = Math.max(
        ( rightConnections * 20 ) + 20, 80
    );

	const size = {
        width: Math.round( width / 10 ) * 10,
        height: Math.round( height / 10 ) * 10
    };

    return size;

};

export function buildEdgePath( points: ConnectionPosition[], to: {
	xPos: number | null;
	yPos: number | null;
	width: number;
	height: number;
}, toSide: string | null ): string {
	if ( points.length < 2 )
		return '';
	const resolved = [ ...points ];
	const last = resolved.length - 1;
	if ( toSide !== null )
		resolved[ last ] = resolveEnd( resolved[ last ], to, toSide );
	return roundedPath( resolved );
};

export const transformWorkflow = ( { workflowStatuses, workflowStatusActions, workflowStatusExits }: WorkflowState ): RenderWorkflow => {

	const nodes = new Map< string, RenderNode >();

	for ( const status of workflowStatuses ) {

		const { statusName, statusId, statusType } = status;
		const startCompleted = statusType === 'StartStatus' || statusType === 'CompletedStatus';

		const outgoing = workflowStatusExits.filter( ( { fromStatus } ) => fromStatus === statusId );
		const bottomConnections = outgoing.filter( ( { fromSide } ) => fromSide === '2' ).length;
		const rightConnections = outgoing.filter( ( { fromSide } ) => fromSide === '1' ).length;
		const titleWidth = new Konva.Text( { text: statusName, fontSize: 15.5, fontStyle: '500' } ).measureSize( statusName ).width;

		const size = startCompleted
			? { width: 160, height: 70 }
			: calculateNodeSize( {
				titleWidth: Math.round( titleWidth * 100 ) / 100,
				bottomConnections,
				rightConnections
			} );

		nodes.set( statusId, {
			...status,
			actions: [],
			incoming: [],
			outgoing: [],
			...size,
			connectionPositions: calculateConnectionPositions( size, startCompleted ? 1 : rightConnections, startCompleted ? 1 : bottomConnections )
		} );
	}

	for ( const action of workflowStatusActions )
		nodes.get( action.statusId )?.actions.push( action );

	const edges: RenderEdge[] = [];

	for ( const path of workflowStatusExits ) {

		if ( !path.toStatus ) continue;

		const from = nodes.get( path.fromStatus );
		const to = nodes.get( path.toStatus );

		// Ignore invalid references, or throw if you prefer strict validation
		if ( !from || !to || path.toIndex === null ) continue;

		const fromPoint = getConnectionPoint( from, path.fromSide, path.fromIndex );
		const toPoint = getConnectionPoint( to, path.toSide!, path.toIndex );

		const parsedPoints = parseCoordinates( path.breakPoints ?? '' );
		const points = [ fromPoint, ...parsedPoints.slice( 1, -1 ), toPoint ];

		const edge: RenderEdge = {
			...path,
			from,
			to,
			points,
			d: buildEdgePath( points, to, path.toSide )
		};

		edges.push( edge );
		from.outgoing.push( edge );
		to.incoming.push( edge );
	}


	const startNodes = [ ...nodes.values() ].filter( node => node.statusType === 'StartStatus' );

	return { nodes, edges, startNodes };

};

/** How close (in canvas px) a dragged point must be to a target before it snaps. */
export const SNAP_THRESHOLD = 8;

/** Two coordinates closer than this are treated as aligned when drawing guides. */
const ALIGN_EPSILON = 0.5;

/** A green alignment line drawn from the dragged point to a point it lines up with. */
export type SnapGuide = {
	from: ConnectionPosition;
	to: ConnectionPosition;
};

export type SnapResult = {
	position: ConnectionPosition;
	guides: SnapGuide[];
};

/**
 * A point that moves with the dragged item, and the points it may snap to.
 * All anchors move together, so one offset is applied to every anchor.
 */
export type SnapAnchor = {
	point: ConnectionPosition;
	targets: readonly ConnectionPosition[];
};

/**
 * Finds the smallest offset on each axis (independently, within `threshold`)
 * that brings any anchor into line with one of its targets. Returns that offset
 * and a guide from each moved anchor to every target it now lines up with.
 */
export function snapAnchors(
	anchors: readonly SnapAnchor[],
	threshold = SNAP_THRESHOLD
): { offset: ConnectionPosition; guides: SnapGuide[] } {

	let offsetX = 0;
	let offsetY = 0;
	let bestDx = Infinity;
	let bestDy = Infinity;

	for ( const { point, targets } of anchors ) {
		for ( const target of targets ) {
			const dx = target.x - point.x;
			const dy = target.y - point.y;

			// Strict "<" means earlier anchors win ties, so list the most important first.
			if ( Math.abs( dx ) <= threshold && Math.abs( dx ) < bestDx ) {
				bestDx = Math.abs( dx );
				offsetX = dx;
			}
			if ( Math.abs( dy ) <= threshold && Math.abs( dy ) < bestDy ) {
				bestDy = Math.abs( dy );
				offsetY = dy;
			}
		}
	}

	const guides: SnapGuide[] = [];

	for ( const { point, targets } of anchors ) {
		const moved = { x: point.x + offsetX, y: point.y + offsetY };

		for ( const target of targets ) {
			const alignedX = Math.abs( target.x - moved.x ) < ALIGN_EPSILON;
			const alignedY = Math.abs( target.y - moved.y ) < ALIGN_EPSILON;

			// Sitting exactly on top of the target: there is no line to draw.
			if ( alignedX && alignedY )
				continue;

			if ( alignedX || alignedY )
				guides.push( { from: moved, to: { x: target.x, y: target.y } } );
		}
	}

	return { offset: { x: offsetX, y: offsetY }, guides };

}

/** Snaps a single point to the nearest of `targets` on each axis. */
export function snapToTargets(
	position: ConnectionPosition,
	targets: readonly ConnectionPosition[],
	threshold = SNAP_THRESHOLD
): SnapResult {

	const { offset, guides } = snapAnchors( [ { point: position, targets } ], threshold );

	return {
		position: { x: position.x + offset.x, y: position.y + offset.y },
		guides
	};

}
