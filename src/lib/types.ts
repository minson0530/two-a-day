export interface UserProfile {
  uid: string;
  name: string;
  photoURL: string | null;
}

export interface Circle {
  id: string;
  name: string;
  code: string;
  owner: string;
  members: string[];
  /** Milliseconds since epoch; 0 while the server timestamp is pending. */
  createdAt: number;
}
