import type { WorkflowStatusActions, WorkflowStatuses, WorkflowStatusExits } from '#/generated/prisma/client';

export type WorkflowState = {
	workflowStatuses: WorkflowStatuses[];
	workflowStatusActions: WorkflowStatusActions[];
	workflowStatusExits: WorkflowStatusExits[];
};

export interface ConnectionPosition {
    x: number;
    y: number;
};

export type ConnectionPositions = {
	top: ConnectionPosition;
	left: ConnectionPosition;
	right: ConnectionPosition[];
	bottom: ConnectionPosition[];
};

export type RenderNode = WorkflowStatuses & {
	width: number;
	height: number;
	actions: WorkflowStatusActions[];
	incoming: RenderEdge[];
	outgoing: RenderEdge[];
	connectionPositions: ConnectionPositions;
};

export type RenderEdge = WorkflowStatusExits & {
	from: RenderNode;
	to: RenderNode;
	points: {
		x: number;
		y: number;
	}[];
	d: string;
};

export type RenderWorkflow = {
	nodes: Map< string, RenderNode >;
	edges: RenderEdge[];
	startNodes: RenderNode[];
};