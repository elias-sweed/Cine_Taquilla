export type AggregateRoot<Id = string> = Entity<Id> & {
  readonly createdAt: Date;
  readonly updatedAt: Date;
};
