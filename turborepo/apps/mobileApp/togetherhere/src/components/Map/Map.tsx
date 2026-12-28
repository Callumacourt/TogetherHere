import {
  GeoJSONSource,
  Map,
  Layer,
  Images,
  ViewStateChangeEvent,
  PressEvent,
  PressEventWithFeatures,
} from '@maplibre/maplibre-react-native';
import { useState, useCallback } from 'react';
import { NativeSyntheticEvent, StyleSheet, View } from 'react-native';
import { MapBounds } from '../../../types/types';
import useClusters from '@/hooks/useClusters';
import useMarkerImages from '@/hooks/useMarkerImages';
import WaveForm from '../WaveForm/WaveForm';

const hashString = (str: string) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
};

const handleClick = (e: NativeSyntheticEvent<PressEventWithFeatures>) => {

  // if it has multiple copies of both i.e. two coordinate sets then it's a cluster so we handle cluster click
  console.log(e.nativeEvent.features)
  // else we handle a single click (loading, opening etc)
}

export default function MapComponent() {
  const [mapBounds, setMapBounds] = useState<MapBounds | null>(null);
  const [mapZoom, setMapZoom] = useState(0);

  const { notes, clusters } = useClusters(mapBounds, mapZoom);
  const {
    images,
    pendingImageRender,
    addToPending,
    registerWaveRef,
    handleLayout,
  } = useMarkerImages(notes);

  // Callback on map nav: the event already carries bounds + zoom
  const handleRegionChange = useCallback(
    (event: NativeSyntheticEvent<ViewStateChangeEvent>) => {
      const { bounds, zoom } = event.nativeEvent;
      const [west, south, east, north] = bounds;
      setMapZoom(zoom);
      setMapBounds((prev) =>
        prev &&
        prev.minLng === west &&
        prev.minLat === south &&
        prev.maxLng === east &&
        prev.maxLat === north
          ? prev
          : { minLng: west, minLat: south, maxLng: east, maxLat: north },
      );
    },
    [],
  );

  return (
    <View style={styles.map}>
      <Map
        logo={false}
        onRegionDidChange={handleRegionChange}
        mapStyle={'https://tiles.openfreemap.org/styles/dark'}
      >
        <GeoJSONSource 
          id="notes-source" 
          data={clusters} 
          onPress={(press: NativeSyntheticEvent<PressEventWithFeatures>) => {
            console.log(press.nativeEvent.features)
        }}>
          <Layer
            id="cluster-layer"
            type='circle'
            filter={['has', 'point_count']}
            paint={{
              "circle-color": 'red',
              "circle-radius": 25,
            }}

          />
          <Layer
            id="notes-layer"
            type="symbol"
            filter= {['!', ["has", "point_count"]]}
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
        {/* render waveforms for notes without an image, then capture them */}
        {pendingImageRender.map((id) => (
          <WaveForm
            ref={registerWaveRef(id)}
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
