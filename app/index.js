import { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

const GEMINI_API_KEY = "AIzaSyD-VPLWfEdOVC9sLYlY0gbkBFLkMg7_bo0";

export default function App() {
  const [input, setInput] = useState('');
  const [recommendation, setRecommendation] = useState(null);
  const [loading, setLoading] = useState(false);

  const getMovieMatch = async () => {
    if (!input) return;
    setLoading(true);
    setRecommendation(null);
    try {
      
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [{ text: `Ти си кино експерт. На български език препоръчай един интересен филм по това описание: "${input}". Дай заглавие и кратко резюме.` }]
          }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 2000,
          }
        })
      });
      
      const data = await response.json();
      
      
      console.log("Gemini 2.5 Response:", data);

      if (data.candidates && data.candidates[0]?.content?.parts?.[0]?.text) {
        setRecommendation(data.candidates[0].content.parts[0].text);
      } else if (data.error) {
        setRecommendation(`Грешка от Google: ${data.error.message}`);
      } else {
        setRecommendation("Моделът 2.5 не върна текст. Провери терминала за детайли.");
      }
    } catch (e) {
      setRecommendation("Грешка при връзката с мрежата.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🎬 MovieMatch AI 2.5</Text>
      
      <TextInput
        style={styles.input}
        placeholder="Опиши какво ти се гледа..."
        placeholderTextColor="#888"
        value={input}
        onChangeText={setInput}
      />

      <TouchableOpacity 
        style={[styles.button, loading && { opacity: 0.7 }]} 
        onPress={getMovieMatch} 
        disabled={loading}
      >
        <Text style={styles.buttonText}>{loading ? "Търся с Gemini 2.5..." : "Намери филм"}</Text>
      </TouchableOpacity>

      {loading && <ActivityIndicator size="large" color="#00ffcc" style={{marginTop: 20}} />}

      {recommendation && (
        <ScrollView style={styles.resultCard}>
          <Text style={styles.resultText}>{recommendation}</Text>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212', alignItems: 'center', paddingTop: 80, paddingHorizontal: 20 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#00ffcc', marginBottom: 30 },
  input: { 
    width: '100%', height: 55, backgroundColor: '#1e1e1e', color: '#fff', 
    borderRadius: 12, paddingHorizontal: 15, fontSize: 16, marginBottom: 20,
    borderWidth: 1, borderColor: '#333'
  },
  button: { 
    backgroundColor: '#00ffcc', paddingVertical: 16, borderRadius: 30, 
    width: '100%', alignItems: 'center', elevation: 5
  },
  buttonText: { color: '#121212', fontWeight: 'bold', fontSize: 18 },
  resultCard: { marginTop: 30, backgroundColor: '#1e1e1e', borderRadius: 15, padding: 20, width: '100%', maxHeight: 400 },
  resultText: { color: '#fff', fontSize: 16, lineHeight: 24 }
});