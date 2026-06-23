import { useSignIn, useSignUp } from '@clerk/clerk-expo';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function SignInScreen() {
  const { signIn, setActive: setSignInActive, isLoaded: signInLoaded } = useSignIn();
  const { signUp, setActive: setSignUpActive, isLoaded: signUpLoaded } = useSignUp();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit() {
    if (!signInLoaded || !signUpLoaded) return;
    setLoading(true);
    setError('');

    try {
      if (isSignUp) {
        const result = await signUp.create({ emailAddress: email, password });
        await setSignUpActive({ session: result.createdSessionId });
      } else {
        const result = await signIn.create({
          identifier: email,
          password,
        });
        await setSignInActive({ session: result.createdSessionId });
      }
    } catch (e: any) {
      setError(e.errors?.[0]?.longMessage ?? 'Something went wrong. Try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-ground">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1 justify-center px-6"
      >
        {/* Logo mark */}
        <View className="items-center mb-10">
          <View className="w-14 h-14 rounded-full bg-rose items-center justify-center mb-4">
            <View className="w-6 h-6 rounded-full bg-white/40" />
          </View>
          <Text className="text-3xl font-bold text-ink tracking-tight">DotDot</Text>
          <Text className="text-sm text-ink/50 mt-1">Connect the dots, one walk at a time.</Text>
        </View>

        {/* Form */}
        <View className="gap-3">
          <TextInput
            className="bg-white border border-black/10 rounded-xl px-4 py-4 text-ink text-base"
            placeholder="Email"
            placeholderTextColor="#6B6F85"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            autoComplete="email"
          />
          <TextInput
            className="bg-white border border-black/10 rounded-xl px-4 py-4 text-ink text-base"
            placeholder="Password"
            placeholderTextColor="#6B6F85"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          {error ? (
            <Text className="text-rose text-sm text-center">{error}</Text>
          ) : null}

          <TouchableOpacity
            onPress={handleSubmit}
            disabled={loading || !email || !password}
            className="bg-rose rounded-xl py-4 items-center mt-2 disabled:opacity-50"
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text className="text-white font-semibold text-base">
                {isSignUp ? 'Create account' : 'Sign in'}
              </Text>
            )}
          </TouchableOpacity>
        </View>

        <TouchableOpacity onPress={() => setIsSignUp(!isSignUp)} className="mt-6 items-center">
          <Text className="text-ink/50 text-sm">
            {isSignUp ? 'Already have an account? ' : "Don't have an account? "}
            <Text className="text-rose font-semibold">
              {isSignUp ? 'Sign in' : 'Sign up'}
            </Text>
          </Text>
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
