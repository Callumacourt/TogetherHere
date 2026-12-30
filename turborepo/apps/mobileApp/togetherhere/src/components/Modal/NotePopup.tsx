import { NotePoint } from "../../../types/types";
import { Pressable, View } from "react-native";
import { Image } from "expo-image";
import { StyleSheet } from "react-native";
import { Text } from "react-native";
import { useAudioPlayer, useAudioPlayerStatus } from "expo-audio"
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { LocationObject } from "expo-location";

type NotePopupProps = {
    userLocation: LocationObject | null,
    note: NotePoint,
    onClose: () => void
}

type NoteState = 
| { status: 'loading'}
| { status: 'ready'; audio_url: string | null, photo_url: string}
| {status: 'error'; message: string}

export default function NotePopup ({userLocation, note, onClose} : NotePopupProps) {
    const [NoteState, setNoteState] = useState<NoteState>({status: "loading"});
    const player = useAudioPlayer(NoteState.status === 'ready' ? NoteState.audio_url : null);
    const status = useAudioPlayerStatus(player);

    useEffect(() => {
        if (userLocation === null) return;
        let cancelled = false;
        const loadAudio = async () => {  
            try {
            const res = await supabase.functions.invoke('clever-processor', {
                body: {
                    p_id: note?.id, 
                    p_lng: userLocation.coords.longitude, 
                    p_lat: userLocation.coords.latitude
                }
            })
            if (cancelled === true) return
            setNoteState({status: 'ready', audio_url: res.data.audio_url, photo_url: res.data.photo_url})
            } catch (err) {
                 if (cancelled) return;
                setNoteState({
                    status: 'error',
                    message: err instanceof Error ? err.message : String(err),
                });
            } 
        }
        loadAudio();
        return () => {cancelled = true};
    }, [note?.id, userLocation !== null])


    // resets player when clip has been listened to
    useEffect(() => {
        if (status.didJustFinish) {
            player.seekTo(0);
            player.pause();
        }
    }, [status.didJustFinish])
    
    return (
        <View style = {styles.sheet}>
            {NoteState.status === 'ready' && (
            <>
                <Image style = {styles.photo}
                    source={NoteState.photo_url}
                    onLoad={() => console.log('loaded')}
                    onError={(e) => console.log('error', e)}
                />
                {NoteState.audio_url && (
                <>
                    <Pressable onPress = {() => {
                    status.playing ? player.pause() : player.play()
                    }}>
                    <Text style={styles.text}>{status.playing ? 'Pause' : 'Play'}</Text>
                    </Pressable>
                </>
                )}
            </>
            )}
            {NoteState.status === 'error' && <Text style={styles.text}>{NoteState.message}</Text>}
            <Pressable onPress={onClose}><Text style = {styles.text}>Close</Text></Pressable>
        </View>
    )
}

const styles = StyleSheet.create({
        sheet: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        padding: 16,
        backgroundColor: '#1c1c1e',
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
        gap: 12,
    },
    photo: { width: '100%', height: 200, borderRadius: 8},
    text: { color: 'white'},
});