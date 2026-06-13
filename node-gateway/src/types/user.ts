import { ObjectId } from "mongodb";

export interface UserDocument {
  _id?: ObjectId;
  email: string;
  password_hash: string;
  full_name: string;
  created_at: Date;
  updated_at: Date;
}

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  created_at: string;
}

export interface JwtPayload {
  sub: string;
  email: string;
}
