/** Body for POST /rides. */
export interface CreateRideInput {
  creatorId: string;
  joinCode: string;
}

/** Body for POST /rides/:id/join. */
export interface JoinRideInput {
  userId: string;
  role?: string;
}
