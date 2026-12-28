import {
  GeoJSONSource,
  Map,
  Layer,
  Images,
  PressEvent,
  PressEventWithFeatures,
} from '@maplibre/maplibre-react-native';
import { NativeSyntheticEvent, StyleSheet, View } from 'react-native';
import useClusters from '@/hooks/useNotes';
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
  const { notes, noteFeatures } = useClusters();
  const {
    images,
    pendingImageRender,
    addToPending,
    registerWaveRef,
    handleLayout,
  } = useMarkerImages(notes);


  return (
    <View style={styles.map}>
      <Map
        logo={false}
        mapStyle={'https://tiles.openfreemap.org/styles/dark'}
      >
        <GeoJSONSource 
          id="notes-source" 
          data={noteFeatures} 
          cluster={true}
          clusterRadius={40}
          clusterMaxZoom={16}
          clusterMinPoints={2}
          onPress={(press: NativeSyntheticEvent<PressEventWithFeatures>) => {
            console.log(press.nativeEvent.features)
        }}>
          <Layer
            id="cluster-layer"
            type='circle'
            filter={['has', 'point_count']}
            paint={{
              "circle-color": 'white',
              "circle-radius": 25,
            }}
          />

          <Layer
            id="cluster-count"
            type='symbol'
            filter={['has', 'point_count']}
            layout={{
              "text-field":  ["get", "point_count_abbreviated"],
              'text-font': ['Noto Sans Regular'],
              'text-size': 14,
              'text-allow-overlap': true,
            }}
            paint={{
              "text-color": 'black'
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
