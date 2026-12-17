import type { optionSchema } from '#/schemas/controls';
import * as z from 'zod';

export type Option = z.infer< typeof optionSchema >;