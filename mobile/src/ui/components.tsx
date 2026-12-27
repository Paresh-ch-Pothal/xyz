import { useEffect, useState, type ReactNode } from 'react'
import {
    ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View, type TextInputProps,
} from 'react-native'
import { colors } from '../theme'

type ButtonProps = {
    title: string
    onPress: () => void
    busy?: boolean
    busyTitle?: string
    variant?: 'primary' | 'outline'
}

export function Button({ title, onPress, busy, busyTitle, variant = 'primary' }: ButtonProps) {
    const outline = variant === 'outline'
    const color = outline ? colors.brand : colors.white
    return (
        <Pressable
            accessibilityRole="button"
            disabled={busy}
            onPress={onPress}
            style={[styles.button, outline ? styles.outline : styles.solid, busy && styles.dim]}
        >
            {busy && <ActivityIndicator color={color} />}
            <Text style={[styles.buttonText, { color }]}>{busy ? busyTitle ?? title : title}</Text>
        </Pressable>
    )
}

export function Card({ children }: { children: ReactNode }) {
    return <View style={styles.card}>{children}</View>
}

type FieldProps = TextInputProps & { label: string; hint?: string }

export function Field({ label, hint, ...input }: FieldProps) {
    return (
        <View style={styles.field}>
            <Text style={styles.label}>{label}</Text>
            <TextInput style={styles.input} placeholderTextColor="#8AA19C" {...input} />
            {hint && <Text style={styles.hint}>{hint}</Text>}
        </View>
    )
}

export function ErrorText({ message }: { message: string }) {
    return <Text accessibilityRole="alert" style={styles.error}>{message}</Text>
}

/** Full-screen loading. After 5 seconds it explains why it is slow. */
export function PageLoader() {
    const [slow, setSlow] = useState(false)
    useEffect(() => {
        const timer = setTimeout(() => setSlow(true), 5000)
        return () => clearTimeout(timer)
    }, [])
    return (
        <View style={styles.loader}>
            <ActivityIndicator size="large" color={colors.brand} />
            <Text style={styles.hint}>Loading...</Text>
            {slow && <Text style={styles.hint}>The server is waking up. This can take up to a minute.</Text>}
        </View>
    )
}

const styles = StyleSheet.create({
    button: {
        minHeight: 48, borderRadius: 12, paddingHorizontal: 16,
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    },
    solid: { backgroundColor: colors.brand },
    outline: { borderWidth: 2, borderColor: colors.brand },
    dim: { opacity: 0.6 },
    buttonText: { fontSize: 16, fontWeight: '700' },
    card: { borderWidth: 1, borderColor: colors.line, backgroundColor: colors.white, borderRadius: 16, padding: 16, gap: 6 },
    field: { gap: 4 },
    label: { fontSize: 16, fontWeight: '700', color: colors.text },
    input: {
        borderWidth: 1, borderColor: colors.line, backgroundColor: colors.white,
        borderRadius: 12, padding: 12, fontSize: 16, color: colors.text,
    },
    hint: { color: colors.muted, fontSize: 14 },
    error: { color: colors.error, fontSize: 15 },
    loader: { padding: 32, alignItems: 'center', gap: 12 },
})

export function Step({ number, title, children }: { number: number; title: string; children: ReactNode }) {
    return (
        <View style={stepStyles.row}>
            <View style={stepStyles.badge}>
                <Text style={stepStyles.badgeText}>{number}</Text>
            </View>
            <View style={stepStyles.content}>
                <Text style={stepStyles.title}>{title}</Text>
                {children}
            </View>
        </View>
    )
}

/** A pill you can tap to select, used to choose a friend. */
export function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
    return (
        <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={onPress}
            style={[stepStyles.chip, selected && stepStyles.chipOn]}
        >
            <Text style={[stepStyles.chipText, selected && stepStyles.chipTextOn]}>{label}</Text>
        </Pressable>
    )
}

/** A big tappable row for the home menu. */
export function MenuRow({ title, hint, onPress }: { title: string; hint: string; onPress: () => void }) {
    return (
        <Pressable accessibilityRole="button" onPress={onPress} style={stepStyles.menu}>
            <View style={{ flex: 1 }}>
                <Text style={stepStyles.menuTitle}>{title}</Text>
                <Text style={styles.hint}>{hint}</Text>
            </View>
            <Text style={stepStyles.arrow}>›</Text>
        </Pressable>
    )
}

const stepStyles = StyleSheet.create({
    row: { flexDirection: 'row', gap: 12 },
    badge: { width: 28, height: 28, borderRadius: 14, backgroundColor: colors.brand, alignItems: 'center', justifyContent: 'center' },
    badgeText: { color: colors.white, fontWeight: '700' },
    content: { flex: 1, gap: 8 },
    title: { fontSize: 18, fontWeight: '700', color: colors.text },
    chip: { borderWidth: 1, borderColor: colors.line, backgroundColor: colors.white, borderRadius: 20, paddingVertical: 8, paddingHorizontal: 14 },
    chipOn: { backgroundColor: colors.brand, borderColor: colors.brand },
    chipText: { color: colors.text, fontSize: 16 },
    chipTextOn: { color: colors.white, fontWeight: '700' },
    menu: {
        flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: colors.line,
        backgroundColor: colors.white, borderRadius: 16, padding: 16,
    },
    menuTitle: { fontSize: 18, fontWeight: '700', color: colors.text },
    arrow: { fontSize: 28, color: colors.brand },
})


/** A tick box with a label. */
export function CheckRow({ label, checked, onChange }: { label: string; checked: boolean; onChange: (on: boolean) => void }) {
    return (
        <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked }}
            onPress={() => onChange(!checked)}
            style={extraStyles.checkRow}
        >
            <View style={[extraStyles.box, checked && extraStyles.boxOn]}>
                {checked && <Text style={extraStyles.tick}>✓</Text>}
            </View>
            <Text style={extraStyles.checkLabel}>{label}</Text>
        </Pressable>
    )
}

/** Plain underlined text that can be tapped. */
export function LinkButton({ title, onPress }: { title: string; onPress: () => void }) {
    return (
        <Pressable accessibilityRole="button" hitSlop={8} onPress={onPress}>
            <Text style={extraStyles.link}>{title}</Text>
        </Pressable>
    )
}

/** A card with a heading, used on the Security screen. */
export function Section({ title, children }: { title: string; children: ReactNode }) {
    return (
        <Card>
            <Text style={extraStyles.sectionTitle}>{title}</Text>
            <View style={{ gap: 12, marginTop: 6 }}>{children}</View>
        </Card>
    )
}

const extraStyles = StyleSheet.create({
    checkRow: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 40 },
    box: { width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: colors.brand, alignItems: 'center', justifyContent: 'center' },
    boxOn: { backgroundColor: colors.brand },
    tick: { color: colors.white, fontWeight: '700' },
    checkLabel: { flex: 1, fontSize: 16, color: colors.text },
    link: { color: colors.brand, fontWeight: '700', textDecorationLine: 'underline', fontSize: 16 },
    sectionTitle: { fontSize: 18, fontWeight: '700', color: colors.text },
})