export type Coordinate = {
  latitude: number;
  longitude: number;
};

export type MapBounds = {
  minLat: number;
  minLng: number;
  maxLat: number;
  maxLng: number;
};

export type NoteList = {
  id: string;
  created_at: string;
  lat: number;
  lng: number;
  audioUrl: string;
  duration_s: number | null;
  photo_url: string;
  geography: string;
}[];

export type NotePoint = { 
  id: string; 
  created_at: string, 
  lat: number; 
  lng: number, 
  audioUrl: string, 
  duration_s: number, 
  photo_url: string 
};
