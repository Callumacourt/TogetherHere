import { fetchAllNotes } from '@/services/fetchNotes';
import { useEffect, useState, useMemo } from 'react';
import { MapBounds, NotePoint } from '../../types/types';
import Supercluster from 'supercluster';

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

export default function useClusters(
  mapBounds: MapBounds | null,
  mapZoom: number,
) {
  const [notes, setNotes] = useState<NotePoint[]>([]);

  const noteFeatures = useMemo(() => toFeatureCollection(notes), [notes]);

  // Rebuild the cluster index whenever the fetched notes change
  const index = useMemo(() => {
    const idx = new Supercluster<NoteProps>({ radius: 40, maxZoom: 16 });
    idx.load(noteFeatures.features);
    return idx;
  }, [noteFeatures]);

  const clusters = useMemo<GeoJSON.FeatureCollection>(() => {
    if (!mapBounds) return {type: 'FeatureCollection', features: []}
    return {type: 'FeatureCollection' as const, features: index.getClusters(
      [mapBounds.minLng, mapBounds.minLat, mapBounds.maxLng, mapBounds.maxLat],
      Math.floor(mapZoom),
    )};
  }, [index, mapBounds, mapZoom]);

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
    clusters,
  };
}
