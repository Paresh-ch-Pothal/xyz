import { Ionicons } from '@expo/vector-icons'
import type { ComponentProps } from 'react'
import { Pressable, StyleSheet } from 'react-native'
import { colors } from '../theme'

export type IconName = ComponentProps<typeof Ionicons>['name']

type Props = { name: IconName; label: string; onPress: () => void; color?: string }

/** A round icon button with a big, easy-to-tap area (48 x 48). */
export function IconButton({ name, label, onPress, color = colors.text }: Props) {
    return (
        <Pressable
            accessibilityRole="button"
            accessibilityLabel={label}
            hitSlop={6}
            onPress={onPress}
            style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        >
            <Ionicons name={name} size={26} color={color} />
        </Pressable>
    )
}

const styles = StyleSheet.create({
    button: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
    pressed: { backgroundColor: '#E3EFEC' },
})