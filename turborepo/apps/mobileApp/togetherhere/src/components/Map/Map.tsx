import { fetchNotes } from '@/services/fetchNotes';
import {
  GeoJSONSource,
  Map,
  MapRef,
  Layer,
  Images,
} from '@maplibre/maplibre-react-native';
import { useEffect, useState, useRef, useMemo } from 'react';
import { captureRef } from 'react-native-view-shot';
import { Image, NativeSyntheticEvent, StyleSheet, View } from 'react-native';
import { MapBounds, NoteList } from '../../../types/types';
import WaveForm from '../WaveForm/WaveForm';

const toFeatureCollection = (
  notesInBounds: NoteList,
): GeoJSON.FeatureCollection => ({
  type: 'FeatureCollection',
  features: notesInBounds.map((note) => ({
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [note.lng, note.lat] },
    properties: { id: note.id, icon: note.id },
  })),
});

const hashString = (str: string) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
};

export default function MapComponent() {
  const [mapBounds, setMapBounds] = useState<MapBounds | null>(null);
  const [notesInBounds, setNotesInBounds] = useState<NoteList>([]);
  const [images, setImages] = useState<Record<string, string>>({});
  const waveRefs = useRef<Record<string, View | null>>({});
  const [pendingImageRender, setPendingImageRender] = useState<string[]>([]);

  const noteFeatures = useMemo(
    () => toFeatureCollection(notesInBounds),
    [notesInBounds],
  );

  // Called when data is missing an image
  const addToPending = (event: NativeSyntheticEvent<{ image: string }>) => {
    const noteId = event.nativeEvent.image;
    // Skip if already in either array
    if (pendingImageRender.includes(noteId)) return;
    if (images[noteId]) return;
    const updated = [...pendingImageRender, noteId];
    setPendingImageRender(updated);
  };

  // Snap a png of the rendered waveform and append it to the image
  // corresponding to the noteid
  const handleLayout = async (noteId: string) => {
    try {
      const url = await captureRef(waveRefs.current[noteId]);
      setPendingImageRender((prev) => prev.filter((id) => id !== noteId));
      setImages((prev) => ({ ...prev, [noteId]: url }));
    } catch (e) {
      console.error(e);
      return;
    }
  };

  const mapElement = useRef<MapRef | null>(null);

  // Fetch all voice notes within map bounds
  useEffect(() => {
    (async () => {
      if (!mapBounds) return;
      const { data, error } = await fetchNotes(mapBounds);
      if (error) {
        console.error(error);
        return;
      }
      setNotesInBounds(data);
    })();
    return () => {};
  }, [mapBounds]);

  // Callback on map nav
  const handleRegionChange = async () => {
    if (!mapElement.current) {
      throw new Error('No map element defined');
    }

    const bounds = await mapElement.current.getBounds();
    const [west, south, east, north] = bounds;
    setMapBounds({ minLng: west, minLat: south, maxLng: east, maxLat: north });
  };

  return (
    <View style={styles.map}>
      <Map
        ref={mapElement}
        onRegionDidChange={handleRegionChange}
        mapStyle={'https://tiles.openfreemap.org/styles/dark'}
      >
        <GeoJSONSource id="notes-source" data={noteFeatures}>
          <Layer
            id="notes-layer"
            type="symbol"
            layout={{ 'icon-image': ['get', 'icon'] }}
          />
          <Images images={images} onImageMissing={addToPending} />
        </GeoJSONSource>
      </Map>
      <View>
        {/* create waveform from noteids without image */}
        {pendingImageRender.map((id) => (
          <WaveForm
            ref={(node) => {
              waveRefs.current[id] = node; // grab view ref from waveform and map to id
            }}
            key={id}
            onLayout={() => handleLayout(id)}
            seed={hashString(id)}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  map: {
    flex: 1,
    alignSelf: 'stretch',
  },
});
