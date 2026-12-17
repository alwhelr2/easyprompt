import { type Workflow, type WorkflowStatusType } from './schemas';
import type { KonvaEventObject } from 'konva/lib/Node';

export function createInitialWorkflow(): Workflow {

	return {
		statuses: [ {
			statusId: 'FCO-100000000',
			statusName: 'Start',
			statusType: 'StartStatus',
			xPos: 150,
			yPos: 50
		}, {
			statusId: 'FCO-100000001',
			statusName: 'Completed',
			statusType: 'CompletedStatus',
			xPos: 150,
			yPos: 450
		} ],
		statusPaths: [ {
			id: 10002,
			fromStatus: 'FCO-100000000',
			fromSide: 0,
			name: 'Top'
		}, {
			id: 10003,
			fromStatus: 'FCO-100000000',
			fromSide: 1,
			name: 'Right'
		}, {
			id: 10004,
			fromStatus: 'FCO-100000000',
			fromSide: 2,
			name: 'Bottom'
		}, {
			id: 10005,
			fromStatus: 'FCO-100000000',
			fromSide: 3,
			name: 'Left'
		} ],
		statusActions: []
	};

}

export const WorkflowSize: Record< WorkflowStatusType, {
	width: number;
	height: number;
} > = {
	CompletedStatus: {
		width: 160, height: 70
	},
	StartStatus: {
		width: 160, height: 70
	},
	CreateBPRequestStatus: {
		width: 200, height: 80
	},
	FormStatus: {
		width: 200, height: 80
	},
	LogicStatus: {
		width: 200, height: 80
	}
};


export const GRID_SIZE = 5;

export const snap = ( value: number, grid = GRID_SIZE ): number => Math.round( value / grid ) * grid;

export const snapOnDrag = ( { currentTarget }: KonvaEventObject< DragEvent > ): void => {
	currentTarget.position( {
		x: snap( currentTarget.x() ),
		y: snap( currentTarget.y() )
	} );
};