import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Stack, router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronRight, CheckCircle, AlertCircle } from 'lucide-react-native';
import { theme } from '@/constants/theme';
import { useBikes } from '@/store/useBikes';
import { useLevel } from '@/store/useLevel';

type ConfidenceLevel = 'low' | 'mid' | 'high';

interface SmartAnswer {
  qid: 'lastRide' | 'gear' | 'fatigue' | 'comfort' | 'tripType' | 'familiarity' | 'tires';
  value: string | number;
  confidence: ConfidenceLevel;
  points: number;
  weighted: number;
}

interface RiderContext {
  answers: SmartAnswer[];
  contextScore: number;
  personalizedNote?: string;
}

interface Question {
  id: SmartAnswer['qid'];
  title: string;
  options: Array<{ value: string | number; label: string; points: number }>;
  coachHint: string;
}

const questions: Question[] = [
  {
    id: 'lastRide',
    title: 'Wann war deine letzte Fahrt?',
    options: [
      { value: 'today', label: 'Heute', points: 0 },
      { value: '1-3days', label: '1-3 Tage', points: 2 },
      { value: '>1week', label: '>1 Woche', points: 4 },
    ],
    coachHint: 'Wenn du länger nicht gefahren bist, plane ein paar ruhige Kilometer zum Reinkommen.',
  },
  {
    id: 'gear',
    title: 'Trägst du heute vollständige Schutzkleidung?',
    options: [
      { value: 'yes', label: 'Ja', points: 0 },
      { value: 'partial', label: 'Teilweise', points: 2 },
      { value: 'no', label: 'Nein', points: 5 },
    ],
    coachHint: 'Handschuhe & Protektoren reduzieren Verletzungsrisiken deutlich.',
  },
  {
    id: 'fatigue',
    title: 'Wie fit fühlst du dich?',
    options: [
      { value: 8, label: 'Top-fit', points: 0 },
      { value: 6, label: 'Gut', points: 1 },
      { value: 4, label: 'Müde', points: 3 },
      { value: 2, label: 'Sehr müde', points: 6 },
    ],
    coachHint: 'Müdigkeit verlängert Reaktionszeiten – kurze Pause hilft.',
  },
  {
    id: 'comfort',
    title: 'Wie wohl fühlst du dich mit den heutigen Bedingungen?',
    options: [
      { value: 'comfortable', label: 'Wohl', points: 0 },
      { value: 'unsure', label: 'Unsicher', points: 2 },
      { value: 'uncomfortable', label: 'Nicht wohl', points: 5 },
    ],
    coachHint: 'Wenn unsicher: wähle spätere Stunde mit besserem Fenster.',
  },
  {
    id: 'tripType',
    title: 'Strecke heute?',
    options: [
      { value: 'short', label: 'Kurz', points: 0 },
      { value: 'tour', label: 'Tour', points: 2 },
      { value: 'undecided', label: 'Unentschlossen', points: 1 },
    ],
    coachHint: 'Bei Nässe lieber kürzere Abschnitte mit Pausen.',
  },
];

const confidenceWeights: Record<ConfidenceLevel, number> = {
  low: 0.7,
  mid: 1.0,
  high: 1.3,
};

export default function DetailCheckScreen() {
  const insets = useSafeAreaInsets();
  const { currentBike } = useBikes();
  const { addXP } = useLevel();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<SmartAnswer[]>([]);
  const [selectedValue, setSelectedValue] = useState<string | number | null>(null);
  const [confidence, setConfidence] = useState<ConfidenceLevel>('mid');
  const [isCompleted, setIsCompleted] = useState(false);
  const [riderContext, setRiderContext] = useState<RiderContext | null>(null);

  const currentQuestion = questions[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === questions.length - 1;
  const canProceed = selectedValue !== null;

  const handleAnswerSelect = useCallback((value: string | number) => {
    setSelectedValue(value);
  }, []);

  const handleConfidenceChange = useCallback((level: ConfidenceLevel) => {
    setConfidence(level);
  }, []);

  const handleNext = useCallback(() => {
    if (!canProceed) return;

    const option = currentQuestion.options.find(opt => opt.value === selectedValue);
    if (!option) return;

    const weight = confidenceWeights[confidence];
    const weightedPoints = option.points * weight;

    const newAnswer: SmartAnswer = {
      qid: currentQuestion.id,
      value: selectedValue,
      confidence,
      points: option.points,
      weighted: weightedPoints,
    };

    const updatedAnswers = [...answers, newAnswer];
    setAnswers(updatedAnswers);

    if (isLastQuestion) {
      // Calculate final result
      const contextScore = updatedAnswers.reduce((sum, answer) => sum + answer.weighted, 0);
      const result: RiderContext = {
        answers: updatedAnswers,
        contextScore,
        personalizedNote: generatePersonalizedNote(updatedAnswers, contextScore),
      };
      
      setRiderContext(result);
      setIsCompleted(true);
      addXP(10); // +10 XP for completing detail check
    } else {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedValue(null);
      setConfidence('mid');
    }
  }, [canProceed, selectedValue, confidence, currentQuestion, answers, isLastQuestion, addXP]);

  const handleSkip = useCallback(() => {
    Alert.alert(
      'Überspringen',
      'Möchtest du den Detail-Check überspringen? Du erhältst dann eine Standard-Empfehlung.',
      [
        { text: 'Abbrechen', style: 'cancel' },
        { 
          text: 'Überspringen', 
          onPress: () => {
            const neutralResult: RiderContext = {
              answers: [],
              contextScore: 0,
              personalizedNote: 'Standard-Empfehlung basierend auf Wetterdaten.',
            };
            setRiderContext(neutralResult);
            setIsCompleted(true);
          }
        },
      ]
    );
  }, []);

  const handleFinish = useCallback(() => {
    router.back();
  }, []);

  const generatePersonalizedNote = (answers: SmartAnswer[], score: number): string => {
    const reasons: string[] = [];
    
    answers.forEach(answer => {
      if (answer.weighted > 2) {
        switch (answer.qid) {
          case 'lastRide':
            if (answer.value !== 'today') {
              reasons.push('längere Fahrpause');
            }
            break;
          case 'gear':
            if (answer.value !== 'yes') {
              reasons.push('unvollständige Schutzkleidung');
            }
            break;
          case 'fatigue':
            if (typeof answer.value === 'number' && answer.value < 6) {
              reasons.push('Müdigkeit');
            }
            break;
          case 'comfort':
            if (answer.value !== 'comfortable') {
              reasons.push('Unsicherheit bei den Bedingungen');
            }
            break;
          case 'tripType':
            if (answer.value === 'tour') {
              reasons.push('längere Strecke geplant');
            }
            break;
        }
      }
    });

    if (score <= 3) {
      return 'Empfohlen: Gute persönliche Voraussetzungen für die Fahrt.';
    } else if (score <= 8) {
      return `Mit Vorsicht: ${reasons.slice(0, 2).join(', ')}.`;
    } else {
      return `Nicht empfohlen: ${reasons.slice(0, 3).join(', ')}.`;
    }
  };

  const getRecommendation = (score: number): { level: string; color: string; icon: any } => {
    if (score <= 3) {
      return { level: 'Empfohlen', color: theme.colors.success, icon: CheckCircle };
    } else if (score <= 8) {
      return { level: 'Mit Vorsicht', color: theme.colors.warning, icon: AlertCircle };
    } else {
      return { level: 'Nicht empfohlen', color: theme.colors.error, icon: AlertCircle };
    }
  };

  if (isCompleted && riderContext) {
    const recommendation = getRecommendation(riderContext.contextScore);
    const IconComponent = recommendation.icon;

    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <Stack.Screen options={{ title: 'Persönliche Empfehlung' }} />
        
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          <View style={styles.resultContainer}>
            <View style={[styles.resultHeader, { backgroundColor: recommendation.color + '20' }]}>
              <IconComponent color={recommendation.color} size={48} />
              <Text style={[styles.resultTitle, { color: recommendation.color }]}>
                {recommendation.level}
              </Text>
            </View>

            <View style={styles.resultContent}>
              <Text style={styles.resultScore}>
                Persönlicher Score: {Math.round(riderContext.contextScore)}/25
              </Text>
              
              <Text style={styles.resultNote}>
                {riderContext.personalizedNote}
              </Text>

              {currentBike && (
                <Text style={styles.bikeInfo}>
                  Profil: {currentBike.name}
                </Text>
              )}
            </View>

            <View style={styles.answersContainer}>
              <Text style={styles.answersTitle}>Deine Antworten:</Text>
              {riderContext.answers.map((answer, index) => {
                const question = questions.find(q => q.id === answer.qid);
                const option = question?.options.find(opt => opt.value === answer.value);
                return (
                  <View key={answer.qid} style={styles.answerItem}>
                    <Text style={styles.answerQuestion}>{question?.title}</Text>
                    <Text style={styles.answerValue}>
                      {option?.label} (Konfidenz: {answer.confidence === 'low' ? 'Niedrig' : answer.confidence === 'mid' ? 'Mittel' : 'Hoch'})
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity style={styles.finishButton} onPress={handleFinish}>
            <Text style={styles.finishButtonText}>Fertig</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <Stack.Screen options={{ title: `Frage ${currentQuestionIndex + 1} von ${questions.length}` }} />
      
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.questionContainer}>
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View 
                style={[
                  styles.progressFill, 
                  { width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }
                ]} 
              />
            </View>
            <Text style={styles.progressText}>
              {currentQuestionIndex + 1} von {questions.length}
            </Text>
          </View>

          <Text style={styles.questionTitle}>{currentQuestion.title}</Text>

          <View style={styles.optionsContainer}>
            {currentQuestion.options.map((option) => (
              <TouchableOpacity
                key={option.value.toString()}
                style={[
                  styles.optionButton,
                  selectedValue === option.value && styles.optionButtonSelected,
                ]}
                onPress={() => handleAnswerSelect(option.value)}
              >
                <Text
                  style={[
                    styles.optionText,
                    selectedValue === option.value && styles.optionTextSelected,
                  ]}
                >
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {selectedValue !== null && (
            <View style={styles.confidenceContainer}>
              <Text style={styles.confidenceTitle}>Wie sicher bist du?</Text>
              <View style={styles.confidenceOptions}>
                {(['low', 'mid', 'high'] as ConfidenceLevel[]).map((level) => (
                  <TouchableOpacity
                    key={level}
                    style={[
                      styles.confidenceButton,
                      confidence === level && styles.confidenceButtonSelected,
                    ]}
                    onPress={() => handleConfidenceChange(level)}
                  >
                    <Text
                      style={[
                        styles.confidenceText,
                        confidence === level && styles.confidenceTextSelected,
                      ]}
                    >
                      {level === 'low' ? 'Niedrig' : level === 'mid' ? 'Mittel' : 'Hoch'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          <View style={styles.coachContainer}>
            <Text style={styles.coachTitle}>💡 Coach-Tipp:</Text>
            <Text style={styles.coachHint}>{currentQuestion.coachHint}</Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
          <Text style={styles.skipButtonText}>Überspringen</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.nextButton, !canProceed && styles.nextButtonDisabled]} 
          onPress={handleNext}
          disabled={!canProceed}
        >
          <Text style={[styles.nextButtonText, !canProceed && styles.nextButtonTextDisabled]}>
            {isLastQuestion ? 'Auswerten' : 'Weiter'}
          </Text>
          {!isLastQuestion && <ChevronRight color={canProceed ? theme.colors.background : theme.colors.textSecondary} size={20} />}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollView: {
    flex: 1,
  },
  questionContainer: {
    padding: theme.spacing.lg,
  },
  progressContainer: {
    marginBottom: theme.spacing.xl,
  },
  progressBar: {
    height: 4,
    backgroundColor: theme.colors.border,
    borderRadius: 2,
    marginBottom: theme.spacing.sm,
  },
  progressFill: {
    height: '100%',
    backgroundColor: theme.colors.primary,
    borderRadius: 2,
  },
  progressText: {
    color: theme.colors.textSecondary,
    fontSize: 14,
    textAlign: 'center',
  },
  questionTitle: {
    color: theme.colors.text,
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: theme.spacing.xl,
    textAlign: 'center',
  },
  optionsContainer: {
    gap: theme.spacing.md,
    marginBottom: theme.spacing.xl,
  },
  optionButton: {
    padding: theme.spacing.lg,
    backgroundColor: theme.colors.cardBackground,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 2,
    borderColor: theme.colors.border,
    ...theme.shadows.small,
  },
  optionButtonSelected: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primary + '10',
  },
  optionText: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: '500',
    textAlign: 'center',
  },
  optionTextSelected: {
    color: theme.colors.primary,
    fontWeight: '600',
  },
  confidenceContainer: {
    marginBottom: theme.spacing.xl,
  },
  confidenceTitle: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: theme.spacing.md,
    textAlign: 'center',
  },
  confidenceOptions: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  confidenceButton: {
    flex: 1,
    padding: theme.spacing.md,
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  confidenceButtonSelected: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primary + '20',
  },
  confidenceText: {
    color: theme.colors.textSecondary,
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
  confidenceTextSelected: {
    color: theme.colors.primary,
    fontWeight: '600',
  },
  coachContainer: {
    padding: theme.spacing.lg,
    backgroundColor: theme.colors.primary + '10',
    borderRadius: theme.borderRadius.lg,
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.primary,
  },
  coachTitle: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: theme.spacing.sm,
  },
  coachHint: {
    color: theme.colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  footer: {
    flexDirection: 'row',
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
    backgroundColor: theme.colors.cardBackground,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  skipButton: {
    flex: 1,
    padding: theme.spacing.lg,
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  skipButtonText: {
    color: theme.colors.textSecondary,
    fontSize: 16,
    fontWeight: '500',
    textAlign: 'center',
  },
  nextButton: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.lg,
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.lg,
    gap: theme.spacing.sm,
  },
  nextButtonDisabled: {
    backgroundColor: theme.colors.border,
  },
  nextButtonText: {
    color: theme.colors.background,
    fontSize: 16,
    fontWeight: '600',
  },
  nextButtonTextDisabled: {
    color: theme.colors.textSecondary,
  },
  finishButton: {
    flex: 1,
    padding: theme.spacing.lg,
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.lg,
  },
  finishButtonText: {
    color: theme.colors.background,
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  resultContainer: {
    padding: theme.spacing.lg,
  },
  resultHeader: {
    alignItems: 'center',
    padding: theme.spacing.xl,
    borderRadius: theme.borderRadius.lg,
    marginBottom: theme.spacing.xl,
  },
  resultTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    marginTop: theme.spacing.md,
    textAlign: 'center',
  },
  resultContent: {
    backgroundColor: theme.colors.cardBackground,
    padding: theme.spacing.lg,
    borderRadius: theme.borderRadius.lg,
    marginBottom: theme.spacing.xl,
    ...theme.shadows.medium,
  },
  resultScore: {
    color: theme.colors.text,
    fontSize: 18,
    fontWeight: '600',
    marginBottom: theme.spacing.md,
    textAlign: 'center',
  },
  resultNote: {
    color: theme.colors.textSecondary,
    fontSize: 16,
    lineHeight: 24,
    marginBottom: theme.spacing.md,
    textAlign: 'center',
  },
  bikeInfo: {
    color: theme.colors.textSecondary,
    fontSize: 14,
    textAlign: 'center',
  },
  answersContainer: {
    backgroundColor: theme.colors.cardBackground,
    padding: theme.spacing.lg,
    borderRadius: theme.borderRadius.lg,
    ...theme.shadows.small,
  },
  answersTitle: {
    color: theme.colors.text,
    fontSize: 18,
    fontWeight: '600',
    marginBottom: theme.spacing.lg,
  },
  answerItem: {
    marginBottom: theme.spacing.md,
    paddingBottom: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  answerQuestion: {
    color: theme.colors.text,
    fontSize: 14,
    fontWeight: '500',
    marginBottom: theme.spacing.xs,
  },
  answerValue: {
    color: theme.colors.textSecondary,
    fontSize: 14,
  },
});