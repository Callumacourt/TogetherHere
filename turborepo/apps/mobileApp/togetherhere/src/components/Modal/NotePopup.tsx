import { NotePoint } from "../../../types/types";
import { Pressable, View } from "react-native";
import { Image } from "expo-image";
import { StyleSheet } from "react-native";
import { Text } from "react-native";

type NotePopupProps = {
    note: NotePoint | null,
    onClose: () => void
}

export default function NotePopup ({note, onClose} : NotePopupProps) {
    console.log(note);
    if (note === null) return null;

    return (
        <View style = {styles.sheet}>
            <Image style = {styles.photo}
                source={note.photo_url}
                onLoad={() => console.log('loaded')}
                onError={(e) => console.log('error', e)}
            />
            <Pressable onPress={onClose}><Text style = {styles.text}>X</Text></Pressable>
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
    photo: { width: '100%', height: 200, borderRadius: 8, backgroundColor: "red"},
    text: { color: 'white'},
});