import { fetchAllNotes } from '@/services/fetchNotes';
import { useEffect, useState, useMemo } from 'react';
import { NotePoint } from '../../types/types';

type NoteProps = { id: string; icon: string };

const toFeatureCollection = (
  notes: NotePoint[],
): GeoJSON.FeatureCollection<GeoJSON.Point, NoteProps> => ({
  type: 'FeatureCollection',
  features: notes.map((note) => ({
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [note.lng, note.lat] },
    properties: { id: note.id, icon: note.id },
  })),
});

export default function useNotes(
) {
  const [notes, setNotes] = useState<NotePoint[]>([]);
  const noteFeatures = useMemo(() => toFeatureCollection(notes), [notes]) ;

  // Load all notes on mount
  useEffect(() => {
    (async () => {
      const { data, error } = await fetchAllNotes();
      if (error) {
        console.error(error);
        return;
      }
      setNotes(data ?? []);
    })();
  }, []);

  return {
    noteFeatures,
    notes,
  };
}
