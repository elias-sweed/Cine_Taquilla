import type { Entity } from './Entity';

export type AggregateRoot<Id = string> = Entity<Id> & {
  readonly createdAt: Date;
  readonly updatedAt: Date;
};
