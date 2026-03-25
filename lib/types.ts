export type Theme = 'light' | 'dark' | 'oled';

export interface User {
  id: string;
  email: string;
  username: string;
  avatar: string | null;
  bio: string | null;
  website: string | null;
  twitter: string | null;
  instagram: string | null;
  created_at: string;
}

export interface Board {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  is_public: boolean;
  cover_image: string | null;
  created_at: string;
  user?: User;
  pins?: Pin[];
  _count?: {
    pins: number;
  };
}

export interface Pin {
  id: string;
  board_id: string;
  user_id: string;
  image_url: string;
  description: string | null;
  link: string | null;
  created_at: string;
  user?: User;
  board?: Board;
  likes?: Like[];
  comments?: Comment[];
  _count?: {
    likes: number;
    comments: number;
  };
  is_liked?: boolean;
}

export interface Like {
  id: string;
  user_id: string;
  pin_id: string;
  created_at: string;
  user?: User;
}

export interface Comment {
  id: string;
  user_id: string;
  pin_id: string;
  parent_id: string | null;
  content: string;
  created_at: string;
  user?: User;
  replies?: Comment[];
}

export interface Follow {
  id: string;
  follower_id: string;
  following_id: string;
  created_at: string;
  follower?: User;
  following?: User;
}

export interface Profile extends User {
  boards?: Board[];
  pins?: Pin[];
  followers?: Follow[];
  following?: Follow[];
  _count?: {
    pins: number;
    boards: number;
    followers: number;
    following: number;
  };
  is_following?: boolean;
}
