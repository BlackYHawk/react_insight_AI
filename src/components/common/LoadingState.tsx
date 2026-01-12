import React from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { TEST_IDS } from '../../utils/accessibility';

interface LoadingStateProps {
  type: 'list' | 'card' | 'form' | 'detail';
  count?: number;
  message?: string;
  testID?: string;
}

/**
 * Skeleton placeholder component for loading states
 */
const SkeletonPlaceholder = ({ children, backgroundColor, highlightColor }: {
  children: React.ReactNode;
  backgroundColor?: string;
  highlightColor?: string;
}) => {
  const [animatedValue] = React.useState(new Animated.Value(0));

  React.useEffect(() => {
    const animation = Animated.loop(
      Animated.timing(animatedValue, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: false,
      })
    );
    animation.start();

    return () => animation.stop();
  }, []);

  const translateX = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [-300, 300],
  });

  return (
    <View style={[styles.skeletonContainer, { backgroundColor: backgroundColor || '#F2F2F7' }]}>
      <Animated.View
        style={[
          styles.skeletonHighlight,
          {
            transform: [{ translateX }],
            backgroundColor: highlightColor || '#FFFFFF',
          },
        ]}
      />
      {children}
    </View>
  );
};

/**
 * Skeleton for plan list items
 */
const PlanListSkeleton = ({ count = 3 }: { count?: number }) => {
  return (
    <View style={styles.listContainer}>
      {Array.from({ length: count }).map((_, index) => (
        <SkeletonPlaceholder key={index} style={styles.skeletonItem}>
          <View style={styles.cardSkeleton}>
            <View style={styles.textLine} />
            <View style={[styles.textLine, styles.textLineShort]} />
            <View style={styles.cardFooter}>
              <View style={[styles.badge, styles.badgeSkeleton]} />
              <View style={[styles.buttonSkeleton, styles.button]} />
            </View>
          </View>
        </SkeletonPlaceholder>
      ))}
    </View>
  );
};

/**
 * Skeleton for individual plan card
 */
const PlanCardSkeleton = () => {
  return (
    <SkeletonPlaceholder style={styles.skeletonCard}>
      <View style={styles.cardSkeleton}>
        <View style={styles.textLine} />
        <View style={[styles.textLine, styles.textLineShort]} />
        <View style={styles.cardFooter}>
          <View style={[styles.badge, styles.badgeSkeleton]} />
          <View style={[styles.buttonSkeleton, styles.button]} />
        </View>
      </View>
    </SkeletonPlaceholder>
  );
};

/**
 * Skeleton for form inputs
 */
const FormSkeleton = ({ count = 3 }: { count?: number }) => {
  return (
    <View style={styles.formContainer}>
      {Array.from({ length: count }).map((_, index) => (
        <SkeletonPlaceholder key={index} style={styles.formItem}>
          <View style={styles.formLabel} />
          <View style={styles.formInput} />
        </SkeletonPlaceholder>
      ))}
    </View>
  );
};

/**
 * Main LoadingState component
 */
export default function LoadingState({ type, count = 3, message, testID }: LoadingStateProps) {
  const renderSkeleton = () => {
    switch (type) {
      case 'list':
        return <PlanListSkeleton count={count} />;
      case 'card':
        return <PlanCardSkeleton />;
      case 'form':
        return <FormSkeleton count={count} />;
      case 'detail':
        return (
          <View style={styles.detailContainer}>
            <PlanCardSkeleton />
          </View>
        );
      default:
        return null;
    }
  };

  return (
    <View style={styles.container} testID={testID || TEST_IDS.LOADING_INDICATOR}>
      {renderSkeleton()}
      {message && (
        <Text style={styles.message}>{message}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  listContainer: {
    padding: 16,
  },
  skeletonItem: {
    marginBottom: 12,
  },
  skeletonCard: {
    marginBottom: 12,
  },
  skeletonContainer: {
    overflow: 'hidden',
    borderRadius: 8,
  },
  skeletonHighlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.3,
  },
  cardSkeleton: {
    padding: 16,
    backgroundColor: '#FFFFFF',
  },
  textLine: {
    height: 16,
    backgroundColor: '#E5E5EA',
    borderRadius: 4,
    marginBottom: 8,
  },
  textLineShort: {
    width: '60%',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  badge: {
    height: 24,
    width: 80,
    borderRadius: 4,
  },
  badgeSkeleton: {
    backgroundColor: '#E5E5EA',
  },
  button: {
    height: 32,
    width: 120,
    borderRadius: 6,
  },
  buttonSkeleton: {
    backgroundColor: '#E5E5EA',
  },
  formContainer: {
    padding: 16,
  },
  formItem: {
    marginBottom: 16,
  },
  formLabel: {
    height: 16,
    width: '30%',
    backgroundColor: '#E5E5EA',
    borderRadius: 4,
    marginBottom: 8,
  },
  formInput: {
    height: 48,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  detailContainer: {
    padding: 16,
  },
  skeletonCard: {
    backgroundColor: '#FFFFFF',
  },
  message: {
    textAlign: 'center',
    marginTop: 16,
    fontSize: 16,
    color: '#8E8E93',
  },
});
