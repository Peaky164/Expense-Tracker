import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../theme';

export default function WelcomeScreen({ onGetStarted, onSignIn }) {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.top}>
        <Image
          source={require('../../assets/logo.png')}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.title}>EXPENSE TRACKER</Text>
        <Text style={styles.tagline}>TRACK • MANAGE • GROW</Text>
      </View>

      <View style={styles.bottom}>
        <Text style={styles.slogan}>Take Control of Your Money</Text>
        <TouchableOpacity
          style={styles.primaryBtn}
          onPress={onGetStarted}
          activeOpacity={0.85}
        >
          <Text style={styles.primaryText}>Get Started  →</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.secondaryBtn}
          onPress={onSignIn}
          activeOpacity={0.85}
        >
          <Text style={styles.secondaryText}>Sign In</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: 24,
  },
  top: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  logo: { width: 180, height: 180, borderRadius: 36 },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.gold,
    letterSpacing: 2,
    marginTop: 24,
  },
  tagline: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.champagne,
    letterSpacing: 2,
    marginTop: 10,
  },
  bottom: { paddingBottom: 32 },
  slogan: {
    fontSize: 22,
    fontStyle: 'italic',
    color: colors.champagne,
    textAlign: 'center',
    marginBottom: 28,
  },
  primaryBtn: {
    backgroundColor: colors.gold,
    borderRadius: 28,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: colors.gold,
    shadowOpacity: 0.5,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },
  primaryText: { color: '#000000', fontSize: 17, fontWeight: '700' },
  secondaryBtn: {
    borderWidth: 1.5,
    borderColor: colors.gold,
    borderRadius: 28,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 14,
  },
  secondaryText: { color: colors.gold, fontSize: 17, fontWeight: '700' },
});