import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, SafeAreaView, Text, View } from 'react-native';
import { useCart } from '../context/CartContext';

export default function Splash() {
  const router = useRouter();
  const { isAuthenticated, loading } = useCart();

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.6)).current;
  const glowAnim = useRef(new Animated.Value(1)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // 1. Initial fade-in and scale-up animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 1200,
        easing: Easing.out(Easing.back(1.5)),
        useNativeDriver: true,
      }),
      Animated.timing(progressAnim, {
        toValue: 1,
        duration: 2200,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: false, // width/layout animations cannot use native driver
      }),
    ]).start(() => {
      // 2. Infinite pulsing halo animation once initial animation finishes
      Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, {
            toValue: 1.15,
            duration: 1200,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(glowAnim, {
            toValue: 1.0,
            duration: 1200,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ])
      ).start();
    });
  }, []);

  useEffect(() => {
    let isMounted = true;
    const startTime = Date.now();

    const redirect = () => {
      const elapsedTime = Date.now() - startTime;
      const remainingTime = Math.max(0, 2500 - elapsedTime);

      setTimeout(() => {
        if (!isMounted) return;
        if (isAuthenticated) {
          router.replace('/(tabs)');
        } else {
          router.replace('/auth');  // Go to auth instead of landing
        }
      }, remainingTime);
    };

    if (!loading) {
      redirect();
    }

    return () => {
      isMounted = false;
    };
  }, [loading, isAuthenticated]);

  return (
    <SafeAreaView className="flex-1 bg-zinc-950 items-center justify-center">
      <StatusBar style="light" />

      {/* Main Container */}
      <Animated.View 
        style={{
          opacity: fadeAnim,
          transform: [{ scale: scaleAnim }],
        }}
        className="items-center justify-center"
      >
        {/* Glow Ring behind logo */}
        <Animated.View
          style={{
            transform: [{ scale: glowAnim }],
          }}
          className="absolute w-36 h-36 rounded-full border border-amber-500/10 bg-amber-500/5 blur-md"
        />

        {/* Outer Ring */}
        <View className="w-28 h-28 rounded-full border border-amber-500/20 bg-zinc-900 flex items-center justify-center shadow-2xl shadow-amber-500/10">
          <Text className="text-5xl">✨</Text>
        </View>

        {/* Logo Text */}
        <Text className="text-white text-3xl font-bold tracking-widest mt-8 uppercase">
          E c o m
        </Text>
        
        {/* Subtitle */}
        <Text className="text-amber-500 text-xs font-semibold tracking-[0.25em] mt-2 uppercase">
          Luxury Collection
        </Text>
      </Animated.View>

      {/* Sleek Progress Loader at Bottom */}
      <View className="absolute bottom-20 items-center justify-center">
        <View className="w-24 h-0.5 bg-zinc-900 rounded-full overflow-hidden">
          <Animated.View 
            style={{
              width: progressAnim.interpolate({
                inputRange: [0, 1],
                outputRange: ['0%', '100%'],
              }),
            }}
            className="h-full bg-amber-500 rounded-full"
          />
        </View>
      </View>
    </SafeAreaView>
  );
}
