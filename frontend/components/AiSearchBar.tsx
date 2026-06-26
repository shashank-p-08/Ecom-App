import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import { aiSearchAPI, ScoredProduct, SuggestResult } from '../services/ai-search';

interface AiSearchBarProps {
  onSearchResults: (results: ScoredProduct[], query: string, intent: string, latencyMs: number) => void;
  onClear: () => void;
  onLoadingChange?: (loading: boolean) => void;
}

export default function AiSearchBar({ onSearchResults, onClear, onLoadingChange }: AiSearchBarProps) {
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [lastIntent, setLastIntent] = useState<string | null>(null);
  const [lastLatency, setLastLatency] = useState<number | null>(null);
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Pulse animation for the AI icon when searching
  useEffect(() => {
    if (isSearching) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 0.4,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
        ]),
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [isSearching]);

  // Debounced suggestion fetching
  const fetchSuggestions = useCallback(async (text: string) => {
    if (text.length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }
    try {
      const result: SuggestResult = await aiSearchAPI.suggest(text);
      setSuggestions(result.suggestions);
      setShowSuggestions(result.suggestions.length > 0);
    } catch {
      setSuggestions([]);
    }
  }, []);

  const handleTextChange = (text: string) => {
    setQuery(text);
    if (text.length === 0) {
      onClear();
      setLastIntent(null);
      setLastLatency(null);
      setSuggestions([]);
      setShowSuggestions(false);
    }

    // Debounce suggestions
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      fetchSuggestions(text);
    }, 300);
  };

  const executeSearch = async (searchQuery: string) => {
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    setShowSuggestions(false);
    onLoadingChange?.(true);

    try {
      const result = await aiSearchAPI.search(searchQuery);
      setLastIntent(result.intent);
      setLastLatency(result.latencyMs);
      onSearchResults(result.results, searchQuery, result.intent, result.latencyMs);
    } catch (err) {
      console.error('AI Search failed:', err);
    } finally {
      setIsSearching(false);
      onLoadingChange?.(false);
    }
  };

  const handleSubmit = () => {
    executeSearch(query);
  };

  const handleSuggestionPress = (suggestion: string) => {
    setQuery(suggestion);
    setShowSuggestions(false);
    executeSearch(suggestion);
  };

  const handleClear = () => {
    setQuery('');
    setSuggestions([]);
    setShowSuggestions(false);
    setLastIntent(null);
    setLastLatency(null);
    onClear();
  };

  const getIntentBadge = () => {
    if (!lastIntent) return null;
    const badges: Record<string, { label: string; color: string }> = {
      semantic: { label: '🧠 Semantic', color: '#a78bfa' },
      filter: { label: '🔍 Filtered', color: '#34d399' },
      hybrid: { label: '⚡ Hybrid', color: '#fbbf24' },
      conversational: { label: '💬 Chat', color: '#60a5fa' },
    };
    const badge = badges[lastIntent] || badges.semantic;
    return (
      <View className="flex-row items-center mt-1.5 gap-2">
        <View
          style={{ backgroundColor: badge.color + '20', borderColor: badge.color, borderWidth: 1 }}
          className="px-2 py-0.5 rounded-full"
        >
          <Text style={{ color: badge.color }} className="text-[10px] font-medium">
            {badge.label}
          </Text>
        </View>
        {lastLatency !== null && (
          <Text className="text-zinc-500 text-[10px]">
            {lastLatency}ms
          </Text>
        )}
      </View>
    );
  };

  return (
    <View>
      {/* Search Input */}
      <View className="bg-zinc-900 rounded-xl px-4 py-3 flex-row items-center border border-zinc-800">
        <Animated.View style={{ opacity: pulseAnim }}>
          <Ionicons
            name={isSearching ? 'sparkles' : 'search'}
            size={20}
            color={query.length > 0 ? '#f59e0b' : '#71717a'}
          />
        </Animated.View>
        <TextInput
          value={query}
          onChangeText={handleTextChange}
          onSubmitEditing={handleSubmit}
          placeholder="AI Search — try 'shoes under 5000'"
          placeholderTextColor="#52525b"
          className="flex-1 ml-3 text-white"
          returnKeyType="search"
          autoCorrect={false}
        />
        {isSearching && (
          <ActivityIndicator size="small" color="#f59e0b" className="mr-2" />
        )}
        {query.length > 0 && !isSearching && (
          <Pressable onPress={handleClear}>
            <Ionicons name="close-circle" size={20} color="#71717a" />
          </Pressable>
        )}
      </View>

      {/* Intent Badge */}
      {getIntentBadge()}

      {/* Suggestions Dropdown */}
      {showSuggestions && (
        <View className="bg-zinc-900 rounded-xl mt-1 border border-zinc-800 overflow-hidden">
          {suggestions.map((suggestion, index) => (
            <Pressable
              key={index}
              onPress={() => handleSuggestionPress(suggestion)}
              className="px-4 py-3 flex-row items-center border-b border-zinc-800"
              style={index === suggestions.length - 1 ? { borderBottomWidth: 0 } : {}}
            >
              <Ionicons name="search-outline" size={16} color="#71717a" className="mr-3" />
              <Text className="text-zinc-300 text-sm ml-3">{suggestion}</Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}
