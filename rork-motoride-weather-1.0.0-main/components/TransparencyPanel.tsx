import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { ChevronDown, ChevronUp, Info } from 'lucide-react-native';
import { theme } from '@/constants/theme';

interface TransparencyPanelProps {
  style?: any;
}

export function TransparencyPanel({ style }: TransparencyPanelProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <View style={[styles.container, style]}>
      <TouchableOpacity
        style={styles.header}
        onPress={() => setIsExpanded(!isExpanded)}
        activeOpacity={0.7}
      >
        <View style={styles.headerContent}>
          <Info color={theme.colors.textSecondary} size={16} />
          <Text style={styles.headerText}>
            Was zeigt & trackt die App?
          </Text>
        </View>
        {isExpanded ? (
          <ChevronUp color={theme.colors.textSecondary} size={16} />
        ) : (
          <ChevronDown color={theme.colors.textSecondary} size={16} />
        )}
      </TouchableOpacity>

      {isExpanded && (
        <View style={styles.content}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Diese App zeigt:</Text>
            <Text style={styles.bulletPoint}>
              • Temperatur, Wind & Böen, Niederschlag (letzte Stunden)
            </Text>
            <Text style={styles.bulletPoint}>
              • Straßenzustand (trocken/teilweise nass/nass/frost)
            </Text>
            <Text style={styles.bulletPoint}>
              • Sicht-Hinweise (z. B. Nebel, tiefe Sonne)
            </Text>
            <Text style={styles.bulletPoint}>
              • Tagesprognosen (Heute/Morgen/Übermorgen)
            </Text>
            <Text style={styles.bulletPoint}>
              • Strecken-Empfehlung je Straßentyp
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Diese App trackt lokal (nur auf deinem Gerät):</Text>
            <Text style={styles.bulletPoint}>
              • Geprüfte Routen (Anzahl/km)
            </Text>
            <Text style={styles.bulletPoint}>
              • Level/XP, Badges
            </Text>
            <Text style={styles.bulletPoint}>
              • Risiko-Verlauf
            </Text>
            <Text style={styles.bulletPoint}>
              • Letzte Empfehlung (für Offline)
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.importantText}>
              Diese App sendet NICHT: personenbezogene Daten an Server.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.noteText}>
              Du kannst unter Einstellungen → &quot;Alle Daten löschen&quot; alles zurücksetzen.
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.cardBackground,
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
    ...theme.shadows.small,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: theme.spacing.md,
    backgroundColor: theme.colors.background,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  headerText: {
    color: theme.colors.text,
    fontSize: 14,
    fontWeight: '600',
  },
  content: {
    padding: theme.spacing.md,
    paddingTop: 0,
  },
  section: {
    marginBottom: theme.spacing.md,
  },
  sectionTitle: {
    color: theme.colors.text,
    fontSize: 13,
    fontWeight: '600',
    marginBottom: theme.spacing.xs,
  },
  bulletPoint: {
    color: theme.colors.textSecondary,
    fontSize: 12,
    lineHeight: 16,
    marginBottom: 2,
  },
  importantText: {
    color: theme.colors.primary,
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  noteText: {
    color: theme.colors.textSecondary,
    fontSize: 11,
    fontStyle: 'italic',
    textAlign: 'center',
  },
});