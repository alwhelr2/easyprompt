import Loading from '#/components/Loading';
import WorkflowPath from '#/components/workflow_canvas/WorkflowPath';
import WorkflowStatus from '#/components/workflow_canvas/WorkflowStatus';
import SnapGuideLayer, { type SnapGuideLayerHandle } from '#/components/workflow_canvas/SnapGuideLayer';
import { workflowStatusTypeSchema, type WorkflowStatusType } from '#/server/AI/schemas';
import type { RenderNode, RenderWorkflow, ConnectionPosition } from '#/server/AI/types';
import { workflowQueryOptions, workflowStatusActionQueryOptions, workflowStatusExitQueryOptions, workflowStatusQueryOptions } from '#/server/Workflows/queries';
import { DragDropProvider, useDraggable } from '@dnd-kit/react';
import { useQuery } from '@tanstack/react-query';
import { createFileRoute, notFound } from '@tanstack/react-router';
import clsx from 'clsx';
import { CircleQuestionMark } from 'lucide-react';
import { useCallback, useEffect, useEffectEvent, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { Layer, Stage } from 'react-konva';
import * as z from 'zod';
import Konva from 'konva';
import { buildEdgePath, getConnectionPoint, snapAnchors, transformWorkflow, type SnapAnchor } from '#/server/Workflows/utilities';
import WorkflowPropsList from '#/components/workflow_canvas/WorkflowPropsList';
import type { KonvaEventObject, NodeConfig, Node } from 'konva/lib/Node';

export const Route = createFileRoute( '/IDEv2/$env/$tenant_app/_EASYProcess/IDE/WorkflowCanvasNoCode' )( {
	component: WorkflowCanvasNoCode,
	validateSearch: z.object( {
		workflowId: z.string()
	} ),
	loaderDeps: ( { search } ) => search,
	context: ( {
		deps: { workflowId }
	} ) => ( {
		workflowQueryOptions: workflowQueryOptions( workflowId ),
		workflowStatusQueryOptions: workflowStatusQueryOptions( workflowId ),
		workflowStatusActionQueryOptions: workflowStatusActionQueryOptions( workflowId ),
		workflowStatusExitQueryOptions: workflowStatusExitQueryOptions( workflowId )
	} ),
	loader: async ( { context } ) => {
		const workflow = await context.queryClient.query( context.workflowQueryOptions );
		if ( !workflow )
			throw notFound( {
				data: 'Invalid workflow!'
			} );
		return workflow;
	},
	head: ( { loaderData, params: { tenant_app } } ) => ( { meta: [ { title: loaderData?.workflowDescription ? `${ loaderData.workflowDescription } (Workflow) / ${ tenant_app.split( '_' )[ 1 ] }` : 'Workflow' } ] } )
} );

const CanvasListObjectClasses: Record< WorkflowStatusType, string > = {
	StartStatus: 'w-9/10 h-1/2 rounded-[50%] bg-[hsl(79,47%,45%)] border border-[#175E8E] flex justify-center items-center',
	CompletedStatus: 'w-9/10 h-1/2 rounded-[50%] bg-[#B83C26] border border-[#B14A4A] flex justify-center items-center',
	CreateBPRequestStatus: 'w-23.75 h-15 rounded-[10px] flex justify-center items-center bg-[#FFDEC8] border-2 border-[#173958A1]',
	FormStatus: 'w-23.75 h-15 rounded-[10px] flex justify-center items-center bg-[#D5FDEB] border-2 border-[#173958A1]',
	LogicStatus: 'w-23.75 h-15 rounded-[10px] flex justify-center items-center bg-[#F9FFE5] border-2 border-[#173958A1]'
};

const WorkflowStatusTitle: Record< WorkflowStatusType, string > = {
	StartStatus: 'Start',
	CompletedStatus: 'Completed',
	CreateBPRequestStatus: 'Create Request',
	FormStatus: 'Form',
	LogicStatus: 'Logic'
};

const CanvasListObject = ( { statusType }: { statusType: WorkflowStatusType } ) => {

	const { ref: dragRef } = useDraggable( {
		id: `canvas_list_object_${ statusType }`,
		data: { statusType }
	} );

	return (
		<div
			ref={ dragRef }
			className={ CanvasListObjectClasses[ statusType ] }
		>
			<span className='text-[18px] font-bold'>{ WorkflowStatusTitle[ statusType ] }</span>
		</div>
	);

};

function WorkflowCanvasNoCode() {

	const workflow = Route.useLoaderData();
	const {
		workflowId,
		workflowDescription
	} = workflow;
	const {
		workflowStatusQueryOptions,
		workflowStatusActionQueryOptions,
		workflowStatusExitQueryOptions,
		env, app
	} = Route.useRouteContext( {
		select: ( {
			workflowStatusQueryOptions,
			workflowStatusActionQueryOptions,
			workflowStatusExitQueryOptions,
			env, app
		} ) => ( {
			workflowStatusQueryOptions,
			workflowStatusActionQueryOptions,
			workflowStatusExitQueryOptions,
			env, app
		} )
	} );
	const [ workflowState, setWorkflowState ] = useState< RenderWorkflow >();
	const [ cursor, setCursor ] = useState< CSSProperties[ 'cursor' ] >( 'default' );
	const [ selectedIds, setSelectedIds ] = useState< string[] >( [] );
	const edgeRefs = useRef( new Map< string, Konva.Path >() );
	const snapGuidesRef = useRef< SnapGuideLayerHandle >( null );
	const canvasContainerRef = useRef< HTMLDivElement >( null );
	const stageRef = useRef< Konva.Stage >( null );
	/** An empty div, sized to the workflow, that gives the canvas area its scrollbars. */
	const scrollAreaRef = useRef< HTMLDivElement >( null );
	/**
	 * The area the workflow needs. Kept in a ref (not state) so growing it never
	 * re-renders React. Only the scroll area div takes this size; the Konva stage
	 * itself is only ever as big as the visible area (see applyStageSize).
	 */
	const contentSize = useRef( { width: 0, height: 0 } );

	const { data: workflowStatuses, isLoading: workflowStatusesLoading, isFetched: workflowStatusesFetched } = useQuery( workflowStatusQueryOptions );
	const { data: workflowStatusActions, isLoading: workflowStatusActionsLoading, isFetched: workflowStatusActionsFetched } = useQuery( workflowStatusActionQueryOptions );
	const { data: workflowStatusExits, isLoading: workflowStatusExitsLoading, isFetched: workflowStatusExitsFetched } = useQuery( workflowStatusExitQueryOptions );

	const workflowLoading = workflowStatusesLoading || workflowStatusActionsLoading || workflowStatusExitsLoading;
	const workflowFetched = workflowStatusesFetched && workflowStatusActionsFetched && workflowStatusExitsFetched;

	const onWorkflowLoaded = useEffectEvent( () => {
		if ( workflowStatuses && workflowStatusActions && workflowStatusExits ) {
			console.log( `${ workflowId }: workflow objects loaded!` );
			setWorkflowState( transformWorkflow( {
				workflowStatuses,
				workflowStatusActions,
				workflowStatusExits
			} ) );
		}
	} );

	const updateConnectedEdgePaths = (
		statusId: string,
		x: number,
		y: number
	) => {

		const node = workflowState?.nodes.get( statusId );

		if ( !node )
			return;

		const updatedNode = {
			...node,
			xPos: x,
			yPos: y
		};

		const connectedEdges = new Set( [
			...node.incoming,
			...node.outgoing
		] );

		for ( const edge of connectedEdges ) {

			const from = edge.from.statusId === statusId
				? updatedNode
				: edge.from;

			const to = edge.to.statusId === statusId
				? updatedNode
				: edge.to;

			const points = [ ...edge.points ];

			points[ 0 ] = getConnectionPoint(
				from,
				edge.fromSide,
				edge.fromIndex
			);

			points[ points.length - 1 ] = getConnectionPoint(
				to,
				edge.toSide!,
				edge.toIndex!
			);

			edgeRefs.current.get( edge.id )?.data(
				buildEdgePath( points, to, edge.toSide )
			);

		}

	};

	/**
	 * Snaps a dragged status so that either its centre lines up with another
	 * status's centre, or one of its attached path endpoints lines up with
	 * another point on that same path. Shows a green guide for every alignment.
	 * Takes and returns the status's top-left position.
	 */
	const snapStatusPosition = (
		statusId: string,
		rawPosition: ConnectionPosition,
		disabled = false
	): ConnectionPosition => {

		const node = workflowState?.nodes.get( statusId );

		// Keep statuses on the canvas: the stage can only grow right and down.
		const position = { x: Math.max( 0, rawPosition.x ), y: Math.max( 0, rawPosition.y ) };

		if ( !workflowState || !node || disabled ) {
			snapGuidesRef.current?.clear();
			return position;
		}

		const halfWidth = node.width / 2;
		const halfHeight = node.height / 2;

		// Centre to centre (listed first, so it wins ties).
		const anchors: SnapAnchor[] = [ {
			point: { x: position.x + halfWidth, y: position.y + halfHeight },
			targets: [ ...workflowState.nodes.values() ]
				.filter( ( other ) => other.statusId !== statusId )
				.map( ( other ) => ( {
					x: ( other.xPos ?? 0 ) + other.width / 2,
					y: ( other.yPos ?? 0 ) + other.height / 2
				} ) )
		} ];

		// Each attached endpoint to the other points on its own path.
		const movedNode = { ...node, xPos: position.x, yPos: position.y };

		for ( const edge of new Set( [ ...node.outgoing, ...node.incoming ] ) ) {
			const last = edge.points.length - 1;
			const fromHere = edge.from.statusId === statusId;
			const toHere = edge.to.statusId === statusId;

			// Points that stay put while this status moves (both ends move on a self-loop).
			const targets = edge.points.filter( ( _, i ) => !( fromHere && i === 0 ) && !( toHere && i === last ) );

			if ( targets.length === 0 )
				continue;

			if ( fromHere )
				anchors.push( { point: getConnectionPoint( movedNode, edge.fromSide, edge.fromIndex ), targets } );
			if ( toHere )
				anchors.push( { point: getConnectionPoint( movedNode, edge.toSide!, edge.toIndex! ), targets } );
		}

		const { offset, guides } = snapAnchors( anchors );

		snapGuidesRef.current?.show( guides );

		return {
			x: Math.max( 0, position.x + offset.x ),
			y: Math.max( 0, position.y + offset.y )
		};

	};

	/** Space kept between the furthest object and the stage edge when it grows. */
	const STAGE_GROW_MARGIN = 300;
	/** How close an object may get to the stage edge before the stage grows. */
	const STAGE_EDGE_MARGIN = 50;

	/**
	 * Shifts the stage's contents to match the scroll position. The stage stays
	 * pinned over the visible area (position: sticky), so scrolling moves what is
	 * drawn on it rather than the canvas element.
	 */
	const syncStageToScroll = useCallback( () => {

		const stage = stageRef.current;
		const container = canvasContainerRef.current;

		if ( !stage || !container )
			return;

		stage.position( { x: -container.scrollLeft, y: -container.scrollTop } );
		stage.batchDraw();

	}, [] );

	/**
	 * Konva's approach for large canvases: the stage is only as big as the visible
	 * area, however big the workflow is. A plain div sized to the workflow provides
	 * the scrolling. Growing the workflow then only resizes that div, and every
	 * frame only draws what is on screen. (A stage as big as the whole workflow
	 * reallocates and redraws huge canvases each time it grows.)
	 */
	const applyStageSize = useCallback( () => {

		const stage = stageRef.current;
		const container = canvasContainerRef.current;
		const scrollArea = scrollAreaRef.current;

		if ( !stage || !container || !scrollArea )
			return;

		const viewWidth = container.clientWidth;
		const viewHeight = container.clientHeight;
		// const canvasWidth = Math.max( contentSize.current.width, viewWidth );
		// const canvasHeight = Math.max( contentSize.current.height, viewHeight );
		const areaWidth = `${ Math.max( contentSize.current.width, viewWidth ) }px`;
		const areaHeight = `${ Math.max( contentSize.current.height, viewHeight ) }px`;

		if ( scrollArea.style.width !== areaWidth )
			scrollArea.style.width = areaWidth;
		if ( scrollArea.style.height !== areaHeight )
			scrollArea.style.height = areaHeight;

		// Only changes when the visible area changes size (window resize, scrollbars).
		if ( viewWidth !== stage.width() || viewHeight !== stage.height() )
			stage.size( { width: viewWidth, height: viewHeight } );

		syncStageToScroll();

	}, [ syncStageToScroll ] );

	/** Grows the content area (never shrinks it) so that the point (right, bottom) fits. */
	const ensureStageFits = ( right: number, bottom: number ) => {

		const container = canvasContainerRef.current;

		if ( !container )
			return;

		const content = contentSize.current;
		let grew = false;

		if ( right + STAGE_EDGE_MARGIN > Math.max( content.width, container.clientWidth ) ) {
			content.width = right + STAGE_GROW_MARGIN;
			grew = true;
		}
		if ( bottom + STAGE_EDGE_MARGIN > Math.max( content.height, container.clientHeight ) ) {
			content.height = bottom + STAGE_GROW_MARGIN;
			grew = true;
		}

		if ( grew )
			applyStageSize();

	};

	const handleStageClick = ( e: KonvaEventObject< MouseEvent, Node< NodeConfig > > ) => {

// 		console.log( `e`, e );
		if ( e.target === e.target.getStage() ) {
			setSelectedIds( [] );
			return;
		}

		const clickedTarget = e.target.parent;
		if ( !clickedTarget ) return;

		console.log( `clickedTarget`, clickedTarget );

		if ( !clickedTarget.hasName( 'workflow_status' ) )
			return;

		const clickedId = clickedTarget.id();

		const metaPressed = e.evt.shiftKey || e.evt.ctrlKey || e.evt.metaKey;
		const isSelected = selectedIds.includes( clickedId );

		if ( !metaPressed && !isSelected )
			setSelectedIds( [ clickedId ] );
		else if ( metaPressed && isSelected )
			setSelectedIds( selectedIds.filter( id => id !== clickedId ) );
		else if ( metaPressed && !isSelected )
			setSelectedIds( [ ...selectedIds, clickedId ] );

	};

	const updateNodePosition = ( statusId: string, x: number, y: number ) => {
		setWorkflowState( ( prev ) => {
			if ( !prev ) return prev;

			const oldNode = prev.nodes.get( statusId );
			if ( !oldNode ) return prev;

			const dx = x - ( oldNode.xPos ?? 0 );
			const dy = y - ( oldNode.yPos ?? 0 );

			// Clone nodes and reset their edge references.
			const nodes = new Map< string, RenderNode >();

			for ( const [ id, node ] of prev.nodes ) {
				nodes.set( id, {
					...node,
					xPos: id === statusId ? x : node.xPos,
					yPos: id === statusId ? y : node.yPos,
					incoming: [],
					outgoing: []
				} );
			}

			// Rebuild edges using the new node references.
			const edges = prev.edges.map( ( edge ) => {
				const from = nodes.get( edge.from.statusId )!;
				const to = nodes.get( edge.to.statusId )!;

				const points = edge.points.map( ( point, index ) => {
					const isStart = index === 0 && edge.from.statusId === statusId;
					const isEnd = index === edge.points.length - 1 && edge.to.statusId === statusId;

					return isStart || isEnd
						? { x: point.x + dx, y: point.y + dy }
						: point;
				} );

				const updatedEdge = {
					...edge,
					from,
					to,
					points,
					d: buildEdgePath( points, to, edge.toSide )
				};

				from.outgoing.push( updatedEdge );
				to.incoming.push( updatedEdge );

				return updatedEdge;
			} );

			return {
				...prev,
				nodes,
				edges
			};
		} );
	};

	/** Replaces one edge's points (and its path data), keeping node edge references in sync. */
	const setEdgePoints = (
		edgeId: string,
		update: ( points: ConnectionPosition[] ) => ConnectionPosition[]
	) => {
		setWorkflowState( ( prev ) => {
			if ( !prev )
				return prev;

			const edges = prev.edges.map( ( edge ) => {
				if ( edge.id !== edgeId ) return edge;

				const points = update( edge.points );

				return {
					...edge,
					points,
					d: buildEdgePath( points, edge.to, edge.toSide )
				};
			} );

			// Rebuild node references so they point to the updated edges.
			const nodes: Map< string, RenderNode > = new Map(
				[ ...prev.nodes ].map( ( [ id, node ] ) => [
					id,
					{ ...node, incoming: [], outgoing: [] }
				] )
			);

			edges.forEach( ( edge ) => {
				nodes.get( edge.from.statusId )?.outgoing.push( edge );
				nodes.get( edge.to.statusId )?.incoming.push( edge );
			} );

			return { ...prev, nodes, edges };
		} );
	};

	const updateEdgeBreakpoint = (
		edgeId: string,
		pointIndex: number,
		point: ConnectionPosition
	) => setEdgePoints( edgeId, ( points ) => points.map( ( p, i ) => ( i === pointIndex ? point : p ) ) );

	/** Inserts a new breakpoint so that it becomes points[ pointIndex ]. */
	const insertEdgeBreakpoint = (
		edgeId: string,
		pointIndex: number,
		point: ConnectionPosition
	) => setEdgePoints( edgeId, ( points ) => [ ...points.slice( 0, pointIndex ), point, ...points.slice( pointIndex ) ] );

	useEffect( () => {

		if ( workflowFetched ) {
			contentSize.current = {
				width: Math.max( ...( workflowStatuses ?? [] )?.map( ( { xPos } ) => xPos ?? 0 ) ) + 300,
				height: Math.max( ...( workflowStatuses ?? [] )?.map( ( { yPos } ) => yPos ?? 0 ) ) + 150
			};
			applyStageSize();
			onWorkflowLoaded();
		}

	}, [ workflowFetched ] );

	useEffect( () => console.log( `workflowState`, workflowState ), [ workflowState ] );

	// Size the stage once it is mounted (refs are all attached by now).
	useLayoutEffect( () => {
		applyStageSize();
	}, [ workflowLoading, applyStageSize ] );

	// Keep the stage matched to the visible area's size and scroll position.
	useEffect( () => {

		const container = canvasContainerRef.current;

		if ( !container )
			return;

		// Coalesce bursts (window resizing, scrollbars appearing) into one resize per frame.
		let frame = 0;
		const observer = new ResizeObserver( () => {
			cancelAnimationFrame( frame );
			frame = requestAnimationFrame( applyStageSize );
		} );

		observer.observe( container );
		container.addEventListener( 'scroll', syncStageToScroll, { passive: true } );

		return () => {
			cancelAnimationFrame( frame );
			observer.disconnect();
			container.removeEventListener( 'scroll', syncStageToScroll );
		};

	}, [ applyStageSize, syncStageToScroll ] );

	return (
		<DragDropProvider>
			<div className='flex flex-col grow canvas overflow-hidden'>
				<div className='flex bg-[#E6E6E6]'>
					<span className='border inline-flex items-center px-1.5 bg-[#FCCE99] text-[.9rem] font-bold'>Canvas</span>
					<span className='grow border inline-flex items-center justify-end px-1.5 text-[firebrick] text-[.9rem] font-bold'>{workflowDescription} (Workflow) / {app}</span>
					<span className='border inline-flex items-center py-1.25 px-1.5 bg-[lightgreen] text-lg font-bold'>{env}</span>
					<Route.Link to='/IDEv2/$env/$tenant_app/Page/Home' className='border inline-flex items-center px-1.5' title='Home Page'><img src='/logo-icon.png' height={36} width={36} /></Route.Link>
					<span className='border inline-flex items-center px-1.5'><CircleQuestionMark size={24} /></span>
				</div>
				<div className='flex grow border overflow-hidden'>
					<div className='w-35 border flex flex-col overflow-auto'>
						{ workflowStatusTypeSchema.options.map( ( { value: statusType } ) => (
							<div key={ statusType } className='min-h-25 max-h-25 min-w-30 max-w-30 flex justify-center items-center border-b border-[#AAA] cursor-grab text-center leading-tight'>
								<CanvasListObject
									statusType={ statusType }
								/>
							</div>
						) ) }
					</div>
					<div ref={ canvasContainerRef } className={ clsx( 'grow basis-0 min-w-0 border overflow-auto', workflowLoading && 'content-center' ) }>
						{ workflowLoading ? <Loading className='m-auto' /> : (
							<div ref={ scrollAreaRef }>
								<Stage
									// No width/height props: the stage is sized directly (see applyStageSize).
									ref={ stageRef }
									// Pinned over the visible area while the div around it scrolls.
									style={ { cursor, position: 'sticky', top: 0, left: 0, width: 'fit-content' } }
									onClick={ handleStageClick }
								>
									<Layer>
										{ workflowState?.edges.map( ( edge ) => (
											<WorkflowPath
												key={ edge.id }
												edge={ edge }
												setCursor={ setCursor }
												onBreakpointChange={ updateEdgeBreakpoint }
												onBreakpointAdd={ insertEdgeBreakpoint }
												onSnapGuidesChange={ ( guides ) => snapGuidesRef.current?.show( guides ) }
												onBreakpointDragMove={ ( { x, y } ) => ensureStageFits( x, y ) }
												registerPath={ path => {
													if ( path )
														edgeRefs.current.set( edge.id, path );
													else
														edgeRefs.current.delete( edge.id );
												} }
											/>
										) ) }
										{ [ ...( workflowState?.nodes.values() ?? [] ) ].map( ( node ) => (
											<WorkflowStatus
												key={ node.statusId }
												node={ node }
												isSelected={ selectedIds.includes( node.statusId ) }
												onDragMove={ ( evt, position ) => {
													// Hold Alt to drag without snapping.
													const snapped = snapStatusPosition( node.statusId, position, evt.evt.altKey );
													updateConnectedEdgePaths( node.statusId, snapped.x, snapped.y );
													ensureStageFits( snapped.x + node.width, snapped.y + node.height );
													return snapped;
												} }
												onDragEnd={ ( { x, y } ) => {
													snapGuidesRef.current?.clear();
													updateNodePosition( node.statusId, x, y );
												} }
											/>
										) ) }
									</Layer>
									<SnapGuideLayer ref={ snapGuidesRef } />
								</Stage>
							</div>
						) }
					</div>
					<WorkflowPropsList
						{ ...workflow }
					/>
				</div>
			</div>
		</DragDropProvider>
	);

}