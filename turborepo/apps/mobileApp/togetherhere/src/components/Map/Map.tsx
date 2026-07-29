import { fetchNotes } from '@/services/fetchNotes';
import {
  GeoJSONSource,
  Map,
  MapRef,
  Layer,
  Images,
} from '@maplibre/maplibre-react-native';
import { useEffect, useState, useRef, useMemo, useCallback } from 'react';
import { captureRef } from 'react-native-view-shot';
import { NativeSyntheticEvent, StyleSheet, View } from 'react-native';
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
    if (!notesInBounds.some((note) => note.id === noteId)) return;
    // Skip if already in either array
    if (pendingImageRender.includes(noteId)) return;
    if (images[noteId]) return;
    setPendingImageRender((prev) => {
      if (prev.includes(noteId)) return prev;
      return [...prev, noteId];
    });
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
    if (!mapBounds) return;
    (async () => {
      const { data, error } = await fetchNotes(mapBounds);
      if (error) {
        console.error(error);
        return;
      }
      setNotesInBounds(data);
      console.log('notes in bounds', notesInBounds);
    })();
    return () => {};
  }, [mapBounds]);

  // Callback on map nav

  const handleRegionChange = useCallback(async () => {
    if (!mapElement.current) {
      throw new Error('No map element defined');
    }

    const bounds = await mapElement.current.getBounds();
    const [west, south, east, north] = bounds;
    if (
      !mapBounds ||
      mapBounds.minLng !== west ||
      mapBounds.minLat !== south ||
      mapBounds.maxLng !== east ||
      mapBounds.maxLat !== north
    ) {
      setMapBounds({
        minLng: west,
        minLat: south,
        maxLng: east,
        maxLat: north,
      });
    }
  }, [mapBounds]);

  return (
    <View style={styles.map}>
      <Map
        ref={mapElement}
        logo={false}
        onRegionDidChange={handleRegionChange}
        mapStyle={'https://tiles.openfreemap.org/styles/dark'}
      >
        <GeoJSONSource id="notes-source" data={noteFeatures}>
          <Layer
            id="notes-layer"
            type="symbol"
            layout={{
              'icon-image': ['get', 'icon'],
              'icon-size': 1,
              'icon-allow-overlap': true,
            }}
          />
        </GeoJSONSource>
        <Images images={images} onImageMissing={addToPending} />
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
