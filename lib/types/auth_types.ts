// Local demo auth user. Replaces the former Supabase Auth user.
export type AuthUser = {
  id: string;
  email?: string | null;
  user_metadata?: {
    name?: string;
  };
};

export interface LoginData {
  email: string;
  password: string;
}

export interface SignupData {
  email: string;
  password: string;
}

export interface CreateProfileData {
  auth_id: string;
  username: string;
  role?: string;
}

export interface ExtendedUser extends AuthUser {
  profile?: {
    id: string;
    username: string | null;
    role: string;
    profile_picture: string | null;
  };
}
