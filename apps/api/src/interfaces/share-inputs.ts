/** Body for POST /rides/:id/shares. ttlSeconds defaults to 4 hours server-side. */
export interface CreateShareInput {
  userId: string;
  ttlSeconds?: number;
}
