import { STATUS_LABELS, type NewcomerStatus } from './api/newcomers';

export const statuses = Object.keys(STATUS_LABELS) as NewcomerStatus[];
