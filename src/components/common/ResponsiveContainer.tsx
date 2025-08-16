import React from 'react';
import { View, ViewStyle, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { responsiveDimensions, isTablet } from '@/utils/responsive';
import { colors } from '@/constants/theme';

interface ResponsiveContainerProps {
  children: React.ReactNode;
  style?: ViewStyle;
  padding?: keyof typeof responsiveDimensions.spacing;
  backgroundColor?: string;
  safeArea?: boolean;
  maxWidth?: number;
  centered?: boolean;
}

export const ResponsiveContainer: React.FC<ResponsiveContainerProps> = ({
  children,
  style,
  padding = 'md',
  backgroundColor = colors.background,
  safeArea = false,
  maxWidth,
  centered = false,
}) => {
  const insets = useSafeAreaInsets();
  
  const containerStyles: ViewStyle = {
    backgroundColor,
    paddingHorizontal: responsiveDimensions.spacing[padding],
    paddingTop: safeArea ? insets.top : 0,
    paddingBottom: safeArea ? insets.bottom : 0,
    maxWidth: maxWidth || (isTablet ? 1200 : '100%'),
    alignSelf: centered ? 'center' : 'stretch',
    width: '100%',
  };

  return (
    <View style={[containerStyles, style]}>
      {children}
    </View>
  );
};

interface ResponsiveGridProps {
  children: React.ReactNode;
  columns?: number;
  spacing?: keyof typeof responsiveDimensions.spacing;
  style?: ViewStyle;
}

export const ResponsiveGrid: React.FC<ResponsiveGridProps> = ({
  children,
  columns = responsiveDimensions.grid.columns.mobile,
  spacing = 'md',
  style,
}) => {
  const gridSpacing = responsiveDimensions.spacing[spacing];
  
  return (
    <View style={[styles.grid, { gap: gridSpacing }, style]}>
      {React.Children.map(children, (child, index) => (
        <View style={[styles.gridItem, { flex: 1 / columns }]}>
          {child}
        </View>
      ))}
    </View>
  );
};

interface ResponsiveRowProps {
  children: React.ReactNode;
  justifyContent?: 'flex-start' | 'center' | 'flex-end' | 'space-between' | 'space-around' | 'space-evenly';
  alignItems?: 'flex-start' | 'center' | 'flex-end' | 'stretch';
  spacing?: keyof typeof responsiveDimensions.spacing;
  style?: ViewStyle;
  wrap?: boolean;
}

export const ResponsiveRow: React.FC<ResponsiveRowProps> = ({
  children,
  justifyContent = 'flex-start',
  alignItems = 'center',
  spacing,
  style,
  wrap = false,
}) => {
  const rowSpacing = spacing ? responsiveDimensions.spacing[spacing] : 0;
  
  return (
    <View 
      style={[
        styles.row, 
        { 
          justifyContent, 
          alignItems, 
          gap: rowSpacing,
          flexWrap: wrap ? 'wrap' : 'nowrap'
        }, 
        style
      ]}
    >
      {children}
    </View>
  );
};

interface ResponsiveColumnProps {
  children: React.ReactNode;
  justifyContent?: 'flex-start' | 'center' | 'flex-end' | 'space-between' | 'space-around' | 'space-evenly';
  alignItems?: 'flex-start' | 'center' | 'flex-end' | 'stretch';
  spacing?: keyof typeof responsiveDimensions.spacing;
  style?: ViewStyle;
}

export const ResponsiveColumn: React.FC<ResponsiveColumnProps> = ({
  children,
  justifyContent = 'flex-start',
  alignItems = 'flex-start',
  spacing,
  style,
}) => {
  const columnSpacing = spacing ? responsiveDimensions.spacing[spacing] : 0;
  
  return (
    <View 
      style={[
        styles.column, 
        { 
          justifyContent, 
          alignItems, 
          gap: columnSpacing 
        }, 
        style
      ]}
    >
      {children}
    </View>
  );
};

interface ResponsiveCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  padding?: keyof typeof responsiveDimensions.spacing;
  elevated?: boolean;
  backgroundColor?: string;
}

export const ResponsiveCard: React.FC<ResponsiveCardProps> = ({
  children,
  style,
  padding = 'md',
  elevated = true,
  backgroundColor = colors.white,
}) => {
  const cardStyles: ViewStyle = {
    backgroundColor,
    borderRadius: responsiveDimensions.components.cardRadius,
    padding: responsiveDimensions.spacing[padding],
    ...(elevated && {
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 6,
      elevation: 3,
      shadowColor: colors.black,
    }),
  };

  return (
    <View style={[cardStyles, style]}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  gridItem: {
    minWidth: 0, // Prevent overflow
  },
  row: {
    flexDirection: 'row',
  },
  column: {
    flexDirection: 'column',
  },
});

export default ResponsiveContainer;