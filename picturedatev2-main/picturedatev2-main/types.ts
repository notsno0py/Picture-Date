import { Models } from "node-appwrite";

export interface UserDocument extends Models.Document {
  premium?: boolean;
  albums?: AlbumDocument[];
  images?: ImageDocument[];
  googlePhotos?: string;
  progress?: number;
}

export interface AlbumDocument extends Models.Document {
  user?: UserDocument;
  title?: string;
  images?: ImageDocument[];
  headerImage?: string;
  description?: string;
  published?: boolean;
  publisher?: string;
}

export interface ImageDocument extends Models.Document {
  dateTaken?: string;
  albums?: AlbumDocument[];
  description?: string;
  user?: UserDocument;
}

export interface GameLogDocument extends Models.Document {
  code: number;
  logs: string;
  host: string;
}
