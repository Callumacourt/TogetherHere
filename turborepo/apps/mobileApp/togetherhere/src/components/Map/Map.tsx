import {
  GeoJSONSource,
  Map,
  Layer,
  Images,
  PressEventWithFeatures,
} from '@maplibre/maplibre-react-native';
import { NativeSyntheticEvent, StyleSheet, View } from 'react-native';
import useClusters from '@/hooks/useNotes';
import useMarkerImages from '@/hooks/useMarkerImages';
import WaveForm from '../WaveForm/WaveForm';
import { useCallback, useState } from 'react';
import { NotePoint } from '../../../types/types';
import NotePopup from '../Modal/NotePopup';
import useLocation from '@/hooks/useLocation';

const hashString = (str: string) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
};

export default function MapComponent() {
  const { notes, noteFeatures } = useClusters();
  const {
    images,
    pendingImageRender,
    addToPending,
    registerWaveRef,
    handleLayout,
  } = useMarkerImages(notes);

  const {userLocation} = useLocation();

  const [selectedNote, setSelectedNote] = useState <NotePoint | null>(null);
  const handleClose = () => {setSelectedNote(null)};

  const handleClick = useCallback((e: NativeSyntheticEvent<PressEventWithFeatures>) => {
    const features = e.nativeEvent.features;
    const feature = features[0];
    const props = feature.properties;
    if (!props) return;
    if (props?.cluster === true) {
      
      // we render a pop up with scrollable select of all notes in the cluster
    } else {
      // we get the id and pull the note info associated with it
      const noteId = (props["id"]);
      const data = notes.find(note => note.id === noteId);
      if (!data) throw new Error("Error fetching note data")
        setSelectedNote(data);
    }
  }, [notes])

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
          onPress={handleClick}>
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
      {selectedNote && <NotePopup userLocation = {userLocation} note={selectedNote} onClose={handleClose}/>}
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
