import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef } from 'react';
import {
    Animated,
    Dimensions,
    StyleSheet,
    TouchableOpacity,
    View
} from 'react-native';

interface FloatingNavProps {
  state: any;
  descriptors: any;
  navigation: any;
}

// Theme color system - automatically derives all colors
const THEME = {
  primary: '#7C3AED',
  primaryDark: '#6C63FF',
  background: '#1C1C2E',
  surface: '#2A2A3E',
  text: '#FFFFFF',
  textSecondary: '#A0AEC0',
  inactive: '#9CA3AF',
};

// Derive glow color from primary color
const deriveGlowColor = (primaryColor: string): string => {
  // Add alpha channel to primary for glow effect
  return primaryColor + '40'; // 40 = 25% opacity in hex
};

const GLOW_COLOR = deriveGlowColor(THEME.primary);
const SPOTLIGHT_COLOR = THEME.primary + '30'; // 30% opacity

interface TabConfig {
  name: string;
  label: string;
  icon: string;
}

const TAB_CONFIGS: TabConfig[] = [
  { name: 'dashboard', label: 'Dashboard', icon: 'home' },
  { name: 'add', label: 'Add', icon: 'add-circle' },
  { name: 'history', label: 'History', icon: 'list' },
  { name: 'profile', label: 'Profile', icon: 'person' },
];

export const FloatingNav: React.FC<FloatingNavProps> = ({
  state,
  descriptors,
  navigation,
}) => {
  const screenWidth = Dimensions.get('window').width;
  const tabWidth = screenWidth / TAB_CONFIGS.length;

  // Animation refs
  const spotlightAnim = useRef(new Animated.Value(0)).current;
  const glowIntensity = useRef(new Animated.Value(0)).current;
  const indicatorScale = useRef(new Animated.Value(1)).current;

  // Auto-scroll spotlight to active tab
  useEffect(() => {
    const targetPosition = state.index * tabWidth;
    Animated.parallel([
      Animated.spring(spotlightAnim, {
        toValue: targetPosition,
        useNativeDriver: false,
        tension: 50,
        friction: 12,
      }),
      Animated.timing(glowIntensity, {
        toValue: 1,
        duration: 400,
        useNativeDriver: false,
      }),
    ]).start();
  }, [state.index, tabWidth, spotlightAnim, glowIntensity]);

  const handleTabPress = (index: number) => {
    const route = state.routes[index];
    const event = navigation.emit({
      type: 'tabPress',
      target: route.key,
      preventDefault: true,
    });

    if (!event.defaultPrevented) {
      navigation.navigate(route.name, route.params);
    }
  };

  return (
    <View style={styles.container}>
      {/* Spotlight glow effect */}
      <Animated.View
        style={[
          styles.spotlightGlow,
          {
            transform: [
              {
                translateX: spotlightAnim.interpolate({
                  inputRange: [0, screenWidth],
                  outputRange: [0, screenWidth],
                }),
              },
            ],
            opacity: glowIntensity,
          },
        ]}
      />

      {/* Floating nav bar background */}
      <View style={[styles.navBar, styles.glassmorphism]}>
        {/* Shine/reflection effect */}
        <View style={styles.shineOverlay} />

        {/* Tab buttons */}
        <View style={styles.tabsContainer}>
          {TAB_CONFIGS.map((tab, index) => (
            <FloatingNavTab
              key={tab.name}
              tab={tab}
              index={index}
              isActive={state.index === index}
              onPress={() => handleTabPress(index)}
              tabWidth={tabWidth}
              spotlightAnim={spotlightAnim}
              glowIntensity={glowIntensity}
            />
          ))}
        </View>
      </View>

      {/* Safety area spacer */}
      <View style={styles.spacer} />
    </View>
  );
};

interface FloatingNavTabProps {
  tab: TabConfig;
  index: number;
  isActive: boolean;
  onPress: () => void;
  tabWidth: number;
  spotlightAnim: Animated.Value;
  glowIntensity: Animated.Value;
}

const FloatingNavTab: React.FC<FloatingNavTabProps> = ({
  tab,
  index,
  isActive,
  onPress,
  tabWidth,
  spotlightAnim,
  glowIntensity,
}) => {
  const scaleAnim = useRef(new Animated.Value(isActive ? 1.1 : 1)).current;
  const opacityAnim = useRef(new Animated.Value(isActive ? 1 : 0.6)).current;
  const colorAnim = useRef(new Animated.Value(isActive ? 1 : 0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: isActive ? 1.1 : 1,
        useNativeDriver: true,
        tension: 80,
        friction: 12,
      }),
      Animated.timing(opacityAnim, {
        toValue: isActive ? 1 : 0.65,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(colorAnim, {
        toValue: isActive ? 1 : 0,
        duration: 300,
        useNativeDriver: false,
      }),
    ]).start();
  }, [isActive, scaleAnim, opacityAnim, colorAnim]);

  // Breathing glow animation for active tab
  const breathingAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isActive) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(breathingAnim, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: false,
          }),
          Animated.timing(breathingAnim, {
            toValue: 0,
            duration: 2000,
            useNativeDriver: false,
          }),
        ])
      ).start();
    }
  }, [isActive, breathingAnim]);

  const iconColor = colorAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [THEME.inactive, THEME.primary],
  });

  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.tabButton, { width: tabWidth }]}
      activeOpacity={0.7}
    >
      <Animated.View
        style={[
          styles.tabContent,
          {
            transform: [{ scale: scaleAnim }],
            opacity: opacityAnim,
          },
        ]}
      >
        {/* Active indicator bar with glow */}
        {isActive && (
          <>
            <Animated.View
              style={[
                styles.indicatorBar,
                {
                  opacity: glowIntensity,
                },
              ]}
            />
            <Animated.View
              style={[
                styles.indicatorGlow,
                {
                  shadowOpacity: breathingAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.4, 0.8],
                  }),
                  shadowRadius: breathingAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [8, 16],
                  }),
                },
              ]}
            />
          </>
        )}

        {/* Icon with color animation */}
        <Animated.View style={{ opacity: opacityAnim }}>
          <Ionicons
            name={tab.icon as any}
            size={24}
            color={
              isActive ? THEME.primary : THEME.inactive
            }
          />
        </Animated.View>

        {/* Label */}
        <Animated.Text
          style={[
            styles.tabLabel,
            {
              color: isActive ? THEME.primary : THEME.inactive,
              opacity: opacityAnim,
            },
          ]}
          numberOfLines={1}
        >
          {tab.label}
        </Animated.Text>
      </Animated.View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  spotlightGlow: {
    position: 'absolute',
    bottom: 60,
    left: 0,
    width: Dimensions.get('window').width / 4,
    height: 120,
    borderRadius: 60,
    backgroundColor: SPOTLIGHT_COLOR,
    zIndex: 0,
  },
  navBar: {
    position: 'absolute',
    bottom: 12,
    left: 16,
    right: 16,
    height: 72,
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    overflow: 'hidden',
    zIndex: 10,
    shadowColor: THEME.primary,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.25,
    shadowRadius: 24,
    elevation: 20,
  },
  glassmorphism: {
    backgroundColor: THEME.background + 'F0', // 94% opacity for matte surface
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  shineOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  tabsContainer: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    zIndex: 11,
  },
  tabButton: {
    minHeight: 72,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabContent: {
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  indicatorBar: {
    position: 'absolute',
    top: -8,
    width: 20,
    height: 4,
    borderRadius: 2,
    backgroundColor: THEME.primary,
  },
  indicatorGlow: {
    position: 'absolute',
    top: -8,
    width: 20,
    height: 4,
    borderRadius: 2,
    backgroundColor: THEME.primary,
    shadowColor: THEME.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.6,
    shadowRadius: 12,
    elevation: 6,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '700',
    marginTop: 4,
    letterSpacing: 0.3,
  },
  spacer: {
    height: 100,
  },
});

export default FloatingNav;
