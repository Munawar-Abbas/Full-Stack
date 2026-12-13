import { ValueTransformer } from 'typeorm';

/** Converts PostgreSQL decimal/numeric strings to JS numbers on read. */
export const columnNumericTransformer: ValueTransformer = {
  to: (value?: number | null): number | null | undefined => value,
  from: (value?: string | null): number | null | undefined => {
    if (value === null) return null;
    if (value === undefined) return undefined;
    return parseFloat(value);
  },
};
