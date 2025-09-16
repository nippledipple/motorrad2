import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { theme } from "@/constants/theme";

export default function ImpressumScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom }]}>
      <ScrollView 
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Impressum</Text>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Angaben gemäß § 5 TMG</Text>
          <Text style={styles.text}>
            Merlin Wolfermann{"\n"}
            Selber Str. 4{"\n"}
            95173 Schönwald{"\n"}
            Deutschland
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Kontakt</Text>
          <Text style={styles.text}>
            E-Mail: merlinwolfermann06@gmail.com
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Verantwortlich für den Inhalt nach § 55 Abs. 2 RStV
          </Text>
          <Text style={styles.text}>
            Merlin Wolfermann{"\n"}
            Selber Str. 4{"\n"}
            95173 Schönwald{"\n"}
            Deutschland
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Haftungsausschluss</Text>
          
          <Text style={styles.subtitle}>Haftung für Inhalte</Text>
          <Text style={styles.text}>
            Als Diensteanbieter sind wir gemäß § 7 Abs.1 TMG für eigene Inhalte 
            auf diesen Seiten nach den allgemeinen Gesetzen verantwortlich. Nach 
            §§ 8 bis 10 TMG sind wir als Diensteanbieter jedoch nicht verpflichtet, 
            übermittelte oder gespeicherte fremde Informationen zu überwachen oder 
            nach Umständen zu forschen, die auf eine rechtswidrige Tätigkeit hinweisen.
          </Text>
          <Text style={styles.text}>
            Verpflichtungen zur Entfernung oder Sperrung der Nutzung von Informationen 
            nach den allgemeinen Gesetzen bleiben hiervon unberührt. Eine diesbezügliche 
            Haftung ist jedoch erst ab dem Zeitpunkt der Kenntnis einer konkreten 
            Rechtsverletzung möglich. Bei Bekanntwerden von entsprechenden 
            Rechtsverletzungen werden wir diese Inhalte umgehend entfernen.
          </Text>

          <Text style={styles.subtitle}>Haftung für Links</Text>
          <Text style={styles.text}>
            Unser Angebot enthält Links zu externen Websites Dritter, auf deren 
            Inhalte wir keinen Einfluss haben. Deshalb können wir für diese fremden 
            Inhalte auch keine Gewähr übernehmen. Für die Inhalte der verlinkten 
            Seiten ist stets der jeweilige Anbieter oder Betreiber der Seiten 
            verantwortlich. Die verlinkten Seiten wurden zum Zeitpunkt der Verlinkung 
            auf mögliche Rechtsverstöße überprüft. Rechtswidrige Inhalte waren zum 
            Zeitpunkt der Verlinkung nicht erkennbar.
          </Text>
          <Text style={styles.text}>
            Eine permanente inhaltliche Kontrolle der verlinkten Seiten ist jedoch 
            ohne konkrete Anhaltspunkte einer Rechtsverletzung nicht zumutbar. Bei 
            Bekanntwerden von Rechtsverletzungen werden wir derartige Links umgehend 
            entfernen.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Urheberrecht</Text>
          <Text style={styles.text}>
            Die durch die Seitenbetreiber erstellten Inhalte und Werke auf diesen 
            Seiten unterliegen dem deutschen Urheberrecht. Die Vervielfältigung, 
            Bearbeitung, Verbreitung und jede Art der Verwertung außerhalb der 
            Grenzen des Urheberrechtes bedürfen der schriftlichen Zustimmung des 
            jeweiligen Autors bzw. Erstellers. Downloads und Kopien dieser Seite 
            sind nur für den privaten, nicht kommerziellen Gebrauch gestattet.
          </Text>
          <Text style={styles.text}>
            Soweit die Inhalte auf dieser Seite nicht vom Betreiber erstellt wurden, 
            werden die Urheberrechte Dritter beachtet. Insbesondere werden Inhalte 
            Dritter als solche gekennzeichnet. Sollten Sie trotzdem auf eine 
            Urheberrechtsverletzung aufmerksam werden, bitten wir um einen 
            entsprechenden Hinweis. Bei Bekanntwerden von Rechtsverletzungen werden 
            wir derartige Inhalte umgehend entfernen.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    padding: theme.spacing.lg,
  },
  title: {
    color: theme.colors.text,
    fontSize: 28,
    fontWeight: "700",
    marginBottom: theme.spacing.xl,
  },
  section: {
    marginBottom: theme.spacing.xl,
  },
  sectionTitle: {
    color: theme.colors.text,
    fontSize: 18,
    fontWeight: "600",
    marginBottom: theme.spacing.md,
  },
  subtitle: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: "600",
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.sm,
  },
  text: {
    color: theme.colors.textSecondary,
    fontSize: 14,
    lineHeight: 22,
    marginBottom: theme.spacing.md,
  },
});