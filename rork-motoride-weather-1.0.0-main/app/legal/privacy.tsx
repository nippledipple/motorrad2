import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { theme } from "@/constants/theme";

export default function PrivacyScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom }]}>
      <ScrollView 
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Datenschutzerklärung</Text>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>1. Datenschutz auf einen Blick</Text>
          
          <Text style={styles.subtitle}>Allgemeine Hinweise</Text>
          <Text style={styles.text}>
            Die folgenden Hinweise geben einen einfachen Überblick darüber, was mit 
            Ihren personenbezogenen Daten passiert, wenn Sie diese App nutzen. 
            Personenbezogene Daten sind alle Daten, mit denen Sie persönlich 
            identifiziert werden können. Ausführliche Informationen zum Thema 
            Datenschutz entnehmen Sie unserer unter diesem Text aufgeführten 
            Datenschutzerklärung.
          </Text>

          <Text style={styles.subtitle}>Datenerfassung in dieser App</Text>
          <Text style={styles.text}>
            <Text style={styles.bold}>Wer ist verantwortlich für die Datenerfassung in dieser App?</Text>
            {"\n\n"}
            Die Datenverarbeitung in dieser App erfolgt durch den App-Betreiber. 
            Dessen Kontaktdaten können Sie dem Abschnitt „Hinweis zur Verantwortlichen 
            Stelle" in dieser Datenschutzerklärung entnehmen.
          </Text>

          <Text style={styles.text}>
            <Text style={styles.bold}>Wie erfassen wir Ihre Daten?</Text>
            {"\n\n"}
            Ihre Daten werden zum einen dadurch erhoben, dass Sie uns diese mitteilen. 
            Hierbei kann es sich z.B. um Daten handeln, die Sie in ein Kontaktformular 
            eingeben.
            {"\n\n"}
            Andere Daten werden automatisch oder nach Ihrer Einwilligung beim Nutzen 
            der App durch unsere IT-Systeme erfasst. Das sind vor allem technische 
            Daten (z.B. Betriebssystem oder Uhrzeit des Seitenaufrufs). Die Erfassung 
            dieser Daten erfolgt automatisch, sobald Sie diese App nutzen.
          </Text>

          <Text style={styles.text}>
            <Text style={styles.bold}>Wofür nutzen wir Ihre Daten?</Text>
            {"\n\n"}
            Die Daten werden erhoben, um eine fehlerfreie Bereitstellung der App zu 
            gewährleisten. Andere Daten können zur Analyse Ihres Nutzerverhaltens 
            verwendet werden.
          </Text>

          <Text style={styles.text}>
            <Text style={styles.bold}>Welche Rechte haben Sie bezüglich Ihrer Daten?</Text>
            {"\n\n"}
            Sie haben jederzeit das Recht, unentgeltlich Auskunft über Herkunft, 
            Empfänger und Zweck Ihrer gespeicherten personenbezogenen Daten zu erhalten. 
            Sie haben außerdem ein Recht, die Berichtigung oder Löschung dieser Daten 
            zu verlangen. Wenn Sie eine Einwilligung zur Datenverarbeitung erteilt haben, 
            können Sie diese Einwilligung jederzeit für die Zukunft widerrufen. Außerdem 
            haben Sie das Recht, unter bestimmten Umständen die Einschränkung der 
            Verarbeitung Ihrer personenbezogenen Daten zu verlangen. Des Weiteren steht 
            Ihnen ein Beschwerderecht bei der zuständigen Aufsichtsbehörde zu.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>2. Allgemeine Hinweise und Pflichtinformationen</Text>
          
          <Text style={styles.subtitle}>Datenschutz</Text>
          <Text style={styles.text}>
            Der Betreiber dieser App nimmt den Schutz Ihrer persönlichen Daten sehr 
            ernst. Wir behandeln Ihre personenbezogenen Daten vertraulich und 
            entsprechend den gesetzlichen Datenschutzvorschriften sowie dieser 
            Datenschutzerklärung.
          </Text>

          <Text style={styles.subtitle}>Hinweis zur verantwortlichen Stelle</Text>
          <Text style={styles.text}>
            Die verantwortliche Stelle für die Datenverarbeitung in dieser App ist:
            {"\n\n"}
            Merlin Wolfermann{"\n"}
            Selber Str. 4{"\n"}
            95173 Schönwald{"\n"}
            Deutschland{"\n"}
            E-Mail: merlinwolfermann06@gmail.com
            {"\n\n"}
            Verantwortliche Stelle ist die natürliche oder juristische Person, die 
            allein oder gemeinsam mit anderen über die Zwecke und Mittel der 
            Verarbeitung von personenbezogenen Daten (z.B. Namen, E-Mail-Adressen o. Ä.) 
            entscheidet.
          </Text>

          <Text style={styles.subtitle}>Speicherdauer</Text>
          <Text style={styles.text}>
            Soweit innerhalb dieser Datenschutzerklärung keine speziellere Speicherdauer 
            genannt wurde, verbleiben Ihre personenbezogenen Daten bei uns, bis der Zweck 
            für die Datenverarbeitung entfällt. Wenn Sie ein berechtigtes Löschersuchen 
            geltend machen oder eine Einwilligung zur Datenverarbeitung widerrufen, werden 
            Ihre Daten gelöscht, sofern wir keine anderen rechtlich zulässigen Gründe für 
            die Speicherung Ihrer personenbezogenen Daten haben (z.B. steuer- oder 
            handelsrechtliche Aufbewahrungsfristen); im letztgenannten Fall erfolgt die 
            Löschung nach Fortfall dieser Gründe.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>3. Datenerfassung in dieser App</Text>
          
          <Text style={styles.subtitle}>Standortdaten</Text>
          <Text style={styles.text}>
            Diese App nutzt Standortdaten, um Ihnen ortsbezogene Wetterinformationen 
            bereitzustellen. Die Standortdaten werden nur mit Ihrer ausdrücklichen 
            Einwilligung erhoben und ausschließlich lokal auf Ihrem Gerät verarbeitet. 
            Eine Übertragung an unsere Server oder Dritte erfolgt nicht.
            {"\n\n"}
            Rechtsgrundlage für die Verarbeitung ist Art. 6 Abs. 1 lit. a DSGVO 
            (Einwilligung).
          </Text>

          <Text style={styles.subtitle}>Lokale Datenspeicherung</Text>
          <Text style={styles.text}>
            Diese App speichert folgende Daten lokal auf Ihrem Gerät:
            {"\n"}
            • Ihre Motorrad-Profile und Einstellungen{"\n"}
            • Ihre Fahrstatistiken und Badges{"\n"}
            • Wetter-Cache-Daten{"\n"}
            • App-Einstellungen
            {"\n\n"}
            Diese Daten werden ausschließlich lokal gespeichert und nicht an unsere 
            Server oder Dritte übertragen. Sie können diese Daten jederzeit über die 
            Funktion "Alle Daten löschen" in den Einstellungen entfernen.
          </Text>

          <Text style={styles.subtitle}>Wetterdaten</Text>
          <Text style={styles.text}>
            Für die Bereitstellung von Wetterinformationen nutzen wir den Dienst 
            Open-Meteo. Dabei werden Ihre Standortkoordinaten an Open-Meteo übertragen, 
            um aktuelle Wetterdaten für Ihren Standort abzurufen. Open-Meteo speichert 
            keine personenbezogenen Daten. Weitere Informationen finden Sie in der 
            Datenschutzerklärung von Open-Meteo unter: https://open-meteo.com/en/privacy
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>4. Ihre Rechte</Text>
          
          <Text style={styles.subtitle}>Auskunftsrecht</Text>
          <Text style={styles.text}>
            Sie haben das Recht, von uns eine Bestätigung darüber zu verlangen, ob 
            personenbezogene Daten, die Sie betreffen, von uns verarbeitet werden. 
            Liegt eine solche Verarbeitung vor, können Sie von uns über folgende 
            Informationen Auskunft verlangen:
            {"\n"}
            • die Zwecke, zu denen die personenbezogenen Daten verarbeitet werden;{"\n"}
            • die Kategorien von personenbezogenen Daten, welche verarbeitet werden;{"\n"}
            • die Empfänger bzw. die Kategorien von Empfängern, gegenüber denen die 
            Sie betreffenden personenbezogenen Daten offengelegt wurden oder noch 
            offengelegt werden;{"\n"}
            • die geplante Dauer der Speicherung der Sie betreffenden personenbezogenen 
            Daten oder, falls konkrete Angaben hierzu nicht möglich sind, Kriterien 
            für die Festlegung der Speicherdauer.
          </Text>

          <Text style={styles.subtitle}>Recht auf Berichtigung</Text>
          <Text style={styles.text}>
            Sie haben ein Recht auf Berichtigung und/oder Vervollständigung gegenüber 
            uns, sofern die verarbeiteten personenbezogenen Daten, die Sie betreffen, 
            unrichtig oder unvollständig sind.
          </Text>

          <Text style={styles.subtitle}>Recht auf Löschung</Text>
          <Text style={styles.text}>
            Sie können von uns verlangen, dass die Sie betreffenden personenbezogenen 
            Daten unverzüglich gelöscht werden, und wir sind verpflichtet, diese Daten 
            unverzüglich zu löschen, sofern einer der folgenden Gründe zutrifft:
            {"\n"}
            • Die Sie betreffenden personenbezogenen Daten sind für die Zwecke, für die 
            sie erhoben oder auf sonstige Weise verarbeitet wurden, nicht mehr notwendig.{"\n"}
            • Sie widerrufen Ihre Einwilligung, auf die sich die Verarbeitung stützte, 
            und es fehlt an einer anderweitigen Rechtsgrundlage für die Verarbeitung.{"\n"}
            • Die Sie betreffenden personenbezogenen Daten wurden unrechtmäßig verarbeitet.
          </Text>

          <Text style={styles.subtitle}>Recht auf Datenübertragbarkeit</Text>
          <Text style={styles.text}>
            Sie haben das Recht, die Sie betreffenden personenbezogenen Daten, die Sie 
            uns bereitgestellt haben, in einem strukturierten, gängigen und 
            maschinenlesbaren Format zu erhalten.
          </Text>

          <Text style={styles.subtitle}>Beschwerderecht bei einer Aufsichtsbehörde</Text>
          <Text style={styles.text}>
            Unbeschadet eines anderweitigen verwaltungsrechtlichen oder gerichtlichen 
            Rechtsbehelfs steht Ihnen das Recht auf Beschwerde bei einer Aufsichtsbehörde, 
            insbesondere in dem Mitgliedstaat ihres Aufenthaltsorts, ihres Arbeitsplatzes 
            oder des Orts des mutmaßlichen Verstoßes zu, wenn Sie der Ansicht sind, dass 
            die Verarbeitung der Sie betreffenden personenbezogenen Daten gegen die DSGVO 
            verstößt.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>5. Kontakt</Text>
          <Text style={styles.text}>
            Bei Fragen zum Datenschutz können Sie sich jederzeit an uns wenden:
            {"\n\n"}
            E-Mail: merlinwolfermann06@gmail.com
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
  bold: {
    fontWeight: "600",
    color: theme.colors.text,
  },
});