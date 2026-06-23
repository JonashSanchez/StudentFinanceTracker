import React, { useEffect, useRef, useState } from 'react';
import {
    Animated,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    View
} from 'react-native';
import { ThemedText } from './themed-text';

interface AngledTabsProps {
  tabs: string[];
  selectedTab: string;
  onTabPress: (tab: string) => void;
}

export const AngledTabs: React.FC<AngledTabsProps> = ({
  tabs,
  selectedTab,
  onTabPress,
}) => {
  const scrollViewRef = useRef<ScrollView>(null);
  const [tabWidths, setTabWidths] = useState<{ [key: number]: number }>({});

  // Scroll to selected tab
  useEffect(() => {
    if (scrollViewRef.current && tabWidths[tabs.indexOf(selectedTab)]) {
      const selectedIndex = tabs.indexOf(selectedTab);
      let scrollX = 0;
      for (let i = 0; i < selectedIndex; i++) {
        scrollX += tabWidths[i] || 80;
      }
      scrollViewRef.current.scrollTo({ x: Math.max(0, scrollX - 20), animated: true });
    }
  }, [selectedTab, tabWidths]);

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollViewRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        contentContainerStyle={styles.scrollContent}
        style={styles.scrollView}
      >
        <View style={styles.tabsWrapper}>
          {tabs.map((tab, index) => (
            <AngledTab
              key={tab}
              label={tab}
              isActive={selectedTab === tab}
              onPress={() => onTabPress(tab)}
              isFirst={index === 0}
              isLast={index === tabs.length - 1}
              onLayout={(width) => {
                setTabWidths((prev) => ({ ...prev, [index]: width }));
              }}
            />
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

interface AngledTabProps {
  label: string;
  isActive: boolean;
  onPress: () => void;
  isFirst: boolean;
  isLast: boolean;
  onLayout: (width: number) => void;
}

const AngledTab: React.FC<AngledTabProps> = ({
  label,
  isActive,
  onPress,
  isFirst,
  isLast,
  onLayout,
}) => {
  const scaleAnim = useRef(new Animated.Value(isActive ? 1 : 0.95)).current;
  const opacityAnim = useRef(new Animated.Value(isActive ? 1 : 0.7)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: isActive ? 1 : 0.95,
        useNativeDriver: true,
        tension: 80,
        friction: 12,
      }),
      Animated.timing(opacityAnim, {
        toValue: isActive ? 1 : 0.7,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  }, [isActive, scaleAnim, opacityAnim]);

  return (
    <Animated.View
      style={[
        styles.tabContainer,
        {
          transform: [{ scale: scaleAnim }],
          opacity: opacityAnim,
        },
      ]}
      onLayout={(e) => onLayout(e.nativeEvent.layout.width)}
    >
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.8}
        style={[
          styles.tab,
          isActive && styles.tabActive,
          isFirst && styles.tabFirst,
          isLast && styles.tabLast,
        ]}
      >
        <View
          style={[
            styles.tabContent,
            isActive && styles.tabContentActive,
          ]}
        >
          <ThemedText
            style={[
              styles.tabLabel,
              isActive && styles.tabLabelActive,
            ]}
            numberOfLines={1}
          >
            {label}
          </ThemedText>
        </View>

        {/* Top border effect for trapezoid look */}
        <View
          style={[
            styles.tabTop,
            isActive && styles.tabTopActive,
          ]}
        />
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
    marginHorizontal: -16,
    paddingHorizontal: 12,
  },
  scrollView: {
    marginHorizontal: 4,
  },
  scrollContent: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  tabsWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: -8,
  },
  tabContainer: {
    marginHorizontal: -4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 4,
  },
  tab: {
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderBottomLeftRadius: 4,
    borderBottomRightRadius: 4,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(160, 174, 192, 0.15)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    overflow: 'hidden',
    position: 'relative',
    transform: [{ skewX: '-8deg' }],
  },
  tabActive: {
    backgroundColor: '#7C3AED',
    borderColor: '#7C3AED',
    shadowColor: '#7C3AED',
    shadowOpacity: 0.35,
    shadowRadius: 12,
  },
  tabFirst: {
    marginLeft: 0,
  },
  tabLast: {
    marginRight: 0,
  },
  tabContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ skewX: '8deg' }],
  },
  tabContentActive: {},
  tabLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#8B92A1',
    lineHeight: 14,
    letterSpacing: 0.3,
  },
  tabLabelActive: {
    color: '#FFFFFF',
  },
  tabTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: 'transparent',
  },
  tabTopActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
});
