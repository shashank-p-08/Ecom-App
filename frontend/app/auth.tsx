import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as WebBrowser from 'expo-web-browser';
import React from 'react';
import { ActivityIndicator, Alert, Pressable, SafeAreaView, ScrollView, Text, TextInput, View } from 'react-native';
import { useCart } from '../context/CartContext';

WebBrowser.maybeCompleteAuthSession();

export default function Auth() {
  const router = useRouter();
  const { login, register, googleAuth, loading } = useCart();
  const [isSignIn, setIsSignIn] = React.useState(true);
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [name, setName] = React.useState('');
  const [errors, setErrors] = React.useState<{[key: string]: string}>({});
  const [showForgotPassword, setShowForgotPassword] = React.useState(false);
  const [resetEmail, setResetEmail] = React.useState('');
  const [resetLoading, setResetLoading] = React.useState(false);
  const [resetSent, setResetSent] = React.useState(false);
  const [googleLoading, setGoogleLoading] = React.useState(false);

  const validateForm = () => {
    const newErrors: {[key: string]: string} = {};
    
    if (!isSignIn && !name.trim()) {
      newErrors.name = 'Name is required';
    }
    
    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Please enter a valid email';
    }
    
    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    
    try {
      if (isSignIn) {
        await login(email, password);
      } else {
        await register(name, email, password);
      }
      // Navigate to tabs after successful auth
      router.replace('/(tabs)');
    } catch (error: any) {
      Alert.alert(
        'Authentication Error',
        error.message || 'Something went wrong. Please try again.'
      );
    }
  };

  const toggleMode = (signIn: boolean) => {
    setIsSignIn(signIn);
    setErrors({});
  };

  const handleForgotPassword = async () => {
    if (!resetEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(resetEmail)) {
      Alert.alert('Error', 'Please enter a valid email address');
      return;
    }

    try {
      setResetLoading(true);
      await new Promise(resolve => setTimeout(resolve, 1500));
      setResetSent(true);
    } catch (error) {
      Alert.alert('Error', 'Failed to send reset link. Please try again.');
    } finally {
      setResetLoading(false);
    }
  };

  const closeForgotPassword = () => {
    setShowForgotPassword(false);
    setResetEmail('');
    setResetSent(false);
  };

  const handleGoogleSignIn = async () => {
    try {
      setGoogleLoading(true);
      
      // Open Google OAuth in browser
      const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?` +
        `client_id=YOUR_GOOGLE_CLIENT_ID` +
        `&redirect_uri=${encodeURIComponent('ecomapp://auth')}` +
        `&response_type=token` +
        `&scope=${encodeURIComponent('openid email profile')}`;
      
      // For development, show message about Google Sign-In setup
      Alert.alert(
        'Google Sign-In Setup Required',
        'To enable Google Sign-In:\n\n1. Go to Google Cloud Console\n2. Create OAuth 2.0 credentials\n3. Add your bundle ID (com.yourcompany.ecomapp)\n4. Add redirect URI: ecomapp://auth',
        [
          { text: 'Continue with Demo', onPress: () => simulateGoogleSignIn() },
          { text: 'Cancel', style: 'cancel' }
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Google Sign-In failed');
    } finally {
      setGoogleLoading(false);
    }
  };

  const simulateGoogleSignIn = async () => {
    try {
      setGoogleLoading(true);
      // Simulate Google auth - in production, this would use real Google OAuth
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const mockGoogleUser = {
        name: 'Google User',
        email: 'google.user@gmail.com',
        googleId: 'google_' + Math.random().toString(36).substr(2, 9)
      };
      
      await googleAuth(mockGoogleUser.name, mockGoogleUser.email, mockGoogleUser.googleId);
      router.replace('/(tabs)');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Google Sign-In failed');
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-zinc-950">
      <StatusBar style="light" />
      
      <ScrollView className="flex-1 px-6" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: 60 }}>
        {/* Header */}
        <View className="mb-8">
          <Pressable onPress={() => router.back()} className="w-10 h-10 bg-zinc-900 rounded-full items-center justify-center mb-6">
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </Pressable>
          <Text className="text-white text-4xl font-bold mb-2">
            {isSignIn ? 'Welcome Back' : 'Create Account'}
          </Text>
          <Text className="text-zinc-400 text-base">
            {isSignIn 
              ? 'Sign in to continue shopping' 
              : 'Sign up to start your shopping journey'}
          </Text>
        </View>

        {/* Toggle */}
        <View className="bg-zinc-900 rounded-xl p-1 flex-row mb-6">
          <Pressable
            onPress={() => toggleMode(true)}
            className={`flex-1 py-3 rounded-lg items-center ${isSignIn ? 'bg-amber-500' : ''}`}
          >
            <Text className={`font-semibold ${isSignIn ? 'text-black' : 'text-zinc-400'}`}>
              Sign In
            </Text>
          </Pressable>
          <Pressable
            onPress={() => toggleMode(false)}
            className={`flex-1 py-3 rounded-lg items-center ${!isSignIn ? 'bg-amber-500' : ''}`}
          >
            <Text className={`font-semibold ${!isSignIn ? 'text-black' : 'text-zinc-400'}`}>
              Sign Up
            </Text>
          </Pressable>
        </View>

        {/* Form */}
        <View className="space-y-4">
          {!isSignIn && (
            <View>
              <Text className="text-zinc-400 text-sm mb-2">Full Name</Text>
              <View className={`bg-zinc-900 rounded-xl px-4 py-4 flex-row items-center ${errors.name ? 'border border-red-500' : ''}`}>
                <Ionicons name="person-outline" size={20} color="#71717a" />
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="John Doe"
                  placeholderTextColor="#71717a"
                  className="flex-1 ml-3 text-white"
                />
              </View>
              {errors.name && <Text className="text-red-500 text-xs mt-1">{errors.name}</Text>}
            </View>
          )}

          <View>
            <Text className="text-zinc-400 text-sm mb-2">Email</Text>
            <View className={`bg-zinc-900 rounded-xl px-4 py-4 flex-row items-center ${errors.email ? 'border border-red-500' : ''}`}>
              <Ionicons name="mail-outline" size={20} color="#71717a" />
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="john.doe@example.com"
                placeholderTextColor="#71717a"
                keyboardType="email-address"
                autoCapitalize="none"
                className="flex-1 ml-3 text-white"
              />
            </View>
            {errors.email && <Text className="text-red-500 text-xs mt-1">{errors.email}</Text>}
          </View>

          <View>
            <Text className="text-zinc-400 text-sm mb-2">Password</Text>
            <View className={`bg-zinc-900 rounded-xl px-4 py-4 flex-row items-center ${errors.password ? 'border border-red-500' : ''}`}>
              <Ionicons name="lock-closed-outline" size={20} color="#71717a" />
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                placeholderTextColor="#71717a"
                secureTextEntry
                className="flex-1 ml-3 text-white"
              />
            </View>
            {errors.password && <Text className="text-red-500 text-xs mt-1">{errors.password}</Text>}
          </View>

          {isSignIn && (
            <Pressable className="self-end" onPress={() => setShowForgotPassword(true)}>
              <Text className="text-amber-500 text-sm">Forgot Password?</Text>
            </Pressable>
          )}

          <Pressable
            onPress={handleSubmit}
            disabled={loading}
            className={`bg-amber-500 py-4 rounded-xl items-center mt-4 ${loading ? 'opacity-70' : ''}`}
          >
            {loading ? (
              <ActivityIndicator color="#000" />
            ) : (
              <Text className="text-black font-bold text-lg">
                {isSignIn ? 'Sign In' : 'Create Account'}
              </Text>
            )}
          </Pressable>

          {/* Social Login */}
          <View className="mt-6">
            <View className="flex-row items-center mb-6">
              <View className="flex-1 h-px bg-zinc-800" />
              <Text className="text-zinc-500 text-sm mx-4">Or continue with</Text>
              <View className="flex-1 h-px bg-zinc-800" />
            </View>

            <View className="flex-row gap-4">
              <Pressable 
                onPress={handleGoogleSignIn}
                disabled={googleLoading}
                className={`flex-1 bg-zinc-900 py-4 rounded-xl items-center flex-row justify-center ${googleLoading ? 'opacity-70' : ''}`}
              >
                {googleLoading ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <>
                    <Ionicons name="logo-google" size={24} color="#fff" />
                    <Text className="text-white ml-2 font-semibold">Google</Text>
                  </>
                )}
              </Pressable>
              <Pressable className="flex-1 bg-zinc-900 py-4 rounded-xl items-center flex-row justify-center">
                <Ionicons name="logo-apple" size={24} color="#fff" />
                <Text className="text-white ml-2 font-semibold">Apple</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Forgot Password Modal */}
      {showForgotPassword && (
        <View className="absolute inset-0 bg-black/80 justify-center px-6">
          <View className="bg-zinc-900 rounded-2xl p-6">
            <View className="flex-row justify-between items-center mb-6">
              <Text className="text-white text-xl font-bold">
                {resetSent ? 'Email Sent!' : 'Reset Password'}
              </Text>
              <Pressable onPress={closeForgotPassword}>
                <Ionicons name="close" size={24} color="#71717a" />
              </Pressable>
            </View>

            {resetSent ? (
              <View className="items-center py-4">
                <View className="w-16 h-16 bg-green-500/20 rounded-full items-center justify-center mb-4">
                  <Ionicons name="checkmark" size={32} color="#22c55e" />
                </View>
                <Text className="text-white text-center mb-2">
                  Password reset link sent!
                </Text>
                <Text className="text-zinc-400 text-center text-sm">
                  Check your email at {resetEmail}
                </Text>
                <Pressable
                  onPress={closeForgotPassword}
                  className="bg-amber-500 px-8 py-3 rounded-xl mt-6"
                >
                  <Text className="text-black font-semibold">Got it</Text>
                </Pressable>
              </View>
            ) : (
              <>
                <Text className="text-zinc-400 text-sm mb-4">
                  Enter your email address and we&apos;ll send you a link to reset your password.
                </Text>

                <View className="bg-zinc-800 rounded-xl px-4 py-4 flex-row items-center mb-4">
                  <Ionicons name="mail-outline" size={20} color="#71717a" />
                  <TextInput
                    value={resetEmail}
                    onChangeText={setResetEmail}
                    placeholder="Enter your email"
                    placeholderTextColor="#71717a"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    className="flex-1 ml-3 text-white"
                  />
                </View>

                <Pressable
                  onPress={handleForgotPassword}
                  disabled={resetLoading}
                  className={`bg-amber-500 py-4 rounded-xl items-center ${resetLoading ? 'opacity-70' : ''}`}
                >
                  {resetLoading ? (
                    <ActivityIndicator color="#000" />
                  ) : (
                    <Text className="text-black font-bold text-lg">Send Reset Link</Text>
                  )}
                </Pressable>
              </>
            )}
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}
