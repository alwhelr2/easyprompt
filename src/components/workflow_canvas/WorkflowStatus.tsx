import { Group, Rect, Text, Ellipse, Circle, Path } from 'react-konva';
import type { ConnectionPosition, RenderNode } from '#/server/AI/types';
import { snapOnDrag } from '#/server/AI/utilities';
import type { KonvaEventObject, NodeConfig, Node } from 'konva/lib/Node';

type WorkflowStatusProps = {
	/** May return an adjusted position (e.g. snapped into alignment); the status is moved there. */
	onDragMove: ( event: KonvaEventObject< DragEvent, Node< NodeConfig > >, position: ConnectionPosition ) => ConnectionPosition | void;
    onDragEnd: ( position: ConnectionPosition ) => void;
	node: RenderNode & {
		width: number;
		height: number;
	};
	isSelected?: boolean;
};

function WorkflowStatus( { onDragMove, onDragEnd, node: { statusName, statusType, statusId, xPos, yPos, width, height, connectionPositions: { top, left, bottom, right } }, isSelected }: WorkflowStatusProps ) {

	const start = statusType === 'StartStatus';
	const completed = statusType === 'CompletedStatus';
	const startCompleted = start || completed;

	return (
		<Group
			x={ xPos ?? 0 }
			y={ yPos ?? 0 }
			id={ statusId }
			name='workflow_status'
			onDragMove={ ( evt ) => {
				snapOnDrag( evt );
				const adjusted = onDragMove( evt, { x: evt.target.x(), y: evt.target.y() } );
				if ( adjusted )
					evt.target.position( adjusted );
			} }
			onDragEnd={ ( evt ) => onDragEnd( { x: evt.target.x(), y: evt.target.y() } ) }
			draggable
		>
			{ startCompleted ? (
				<Ellipse
					radiusX={ width / 2 }
					radiusY={ height / 2 }
					offset={ { x: -( width / 2 ), y: -( height / 2 ) } }
					fill={ statusType === 'StartStatus' ? '#87A93D' : statusType === 'CompletedStatus' ? '#B83C26' : '#E5F5FF' }
					shadowColor={ isSelected ? '#AA6666' : undefined }
					shadowOffset={ { x: 0, y: 0 } }
					shadowBlur={ isSelected ? 10 : 0 }
					// Draw the shadow once (not again for the stroke) and skip Konva's extra buffer pass.
					shadowForStrokeEnabled={ false }
					perfectDrawEnabled={ false }
					stroke={ isSelected ? 'red' : '#003344' }
					strokeWidth={ isSelected ? 3 : 1 }
					shadowEnabled={ isSelected ?? false }
				/>
			) : (
				<Rect
					width={ width }
					height={ height }
					fill={ statusType === 'FormStatus' ? '#D5FDEB' : statusType === 'CreateBPRequestStatus' ? '#FFDEC8' : '#F9FFE5' }
					cornerRadius={ startCompleted ? 250 : 8 }
					shadowColor={ isSelected ? '#AA6666' : undefined }
					shadowOffset={ { x: 0, y: 0 } }
					shadowBlur={ isSelected ? 10 : 0 }
					// Draw the shadow once (not again for the stroke) and skip Konva's extra buffer pass.
					shadowForStrokeEnabled={ false }
					perfectDrawEnabled={ false }
					stroke={ isSelected ? 'red' : '#003344' }
					strokeWidth={ isSelected ? 3 : 1 }
					shadowEnabled={ isSelected ?? false }
				/>
			) }
			<Circle
				id='Top'
				fill='grey'
				{ ...top }
				radius={ 4 }
			/>
			<Circle
				id='Left'
				fill='grey'
				{ ...left }
				radius={ 4 }
			/>
			{ bottom.map( ( bottom, i ) => (
				<Circle
					key={ `Bottom_Action_${ i }` }
					id='Bottom'
					fill='grey'
					{ ...bottom }
					radius={ 4 }
				/>
			) ) }
			{ right.map( ( right, i ) => (
				<Circle
					key={ `Right_Action_${ i }` }
					id='Right'
					fill='grey'
					{ ...right }
					radius={ 4 }
				/>
			) ) }
			<Text
				align='center'
				y={ startCompleted ? 38 : 18 }
				width={ width }
				text={ statusName }
				fontSize={ 15.2 }
				listening={ false }
			/>
			{ start && (
				<Path
					x={ 68 }
					y={ 12 }
					data='M13 3h-2v10h2V3zm4.83 2.17l-1.42 1.42C17.99 7.86 19 9.81 19 12c0 3.87-3.13 7-7 7s-7-3.13-7-7c0-2.19 1.01-4.14 2.58-5.42L6.17 5.17C4.23 6.82 3 9.26 3 12c0 4.97 4.03 9 9 9s9-4.03 9-9c0-2.74-1.23-5.18-3.17-6.83z'
					fill='black'
					listening={ false }
				/>
			) }
			{ completed && (
				<Path
					x={ 68 }
					y={ 12 }
					data='M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-5-9h10v2H7z'
					fill='black'
					listening={ false }
				/>
			) }
		</Group>
	);

}

export default WorkflowStatus;