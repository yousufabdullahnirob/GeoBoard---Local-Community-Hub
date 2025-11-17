
export enum PostType {
  Discussion = 'Discussion',
  Event = 'Event',
  Alert = 'Alert',
}

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface Post {
  id: string;
  author: string;
  type: PostType;
  title: string;
  content: string;
  location: Coordinates;
  timestamp: number;
  likes: number;
}
