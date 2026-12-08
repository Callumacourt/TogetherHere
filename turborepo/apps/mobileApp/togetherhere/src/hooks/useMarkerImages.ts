import { useRef, useState } from 'react';
import { NativeSyntheticEvent, View } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import { NotePoint } from '../../types/types';

export default function useMarkerImages(notes: NotePoint[]) {
  const [images, setImages] = useState<Record<string, string>>({});
  const [pendingImageRender, setPendingImageRender] = useState<string[]>([]);
  const waveRefs = useRef<Record<string, View | null>>({});

  // Called by the map when a feature references an image it doesn't have yet
  const addToPending = (event: NativeSyntheticEvent<{ image: string }>) => {
    const noteId = event.nativeEvent.image;
    if (!notes.some((note) => note.id === noteId)) return;
    if (images[noteId]) return;
    setPendingImageRender((prev) =>
      prev.includes(noteId) ? prev : [...prev, noteId],
    );
  };

  // Attach to each offscreen WaveForm so it can be captured
  const registerWaveRef = (noteId: string) => (node: View | null) => {
    if (node) waveRefs.current[noteId] = node;
    else delete waveRefs.current[noteId];
  };

  // Snap a png of the rendered waveform and store it under the note id
  const handleLayout = async (noteId: string) => {
    const node = waveRefs.current[noteId];
    if (!node) return;
    try {
      const url = await captureRef(node);
      setImages((prev) => ({ ...prev, [noteId]: url }));
      setPendingImageRender((prev) => prev.filter((id) => id !== noteId));
    } catch (e) {
      console.error(e);
    }
  };

  return {
    images,
    pendingImageRender,
    addToPending,
    registerWaveRef,
    handleLayout,
  };
}
