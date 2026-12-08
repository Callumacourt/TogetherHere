import { supabase } from '@/lib/supabase';
import type { MapBounds } from '../../types/types';
import { NotePoint } from '../../types/types';

// for gradual loading if notes
export async function fetchNotes(mapBounds: MapBounds) {
  console.log('calling fetchnotes');
  try {
    const notes = await supabase.rpc('notes_in_bounds', {
      min_lng: mapBounds.minLng,
      min_lat: mapBounds.minLat,
      max_lng: mapBounds.maxLng,
      max_lat: mapBounds.maxLat,
    });
    return notes;
  } catch (e) {
    return { data: null, error: e };
  }
}

export async function fetchAllNotes() {
  try {
    const { data, error } = await supabase.rpc('all_notes');
    return { data: data as NotePoint[] | null, error: error };
  } catch (e) {
    return { data: null, error: e };
  }
}
