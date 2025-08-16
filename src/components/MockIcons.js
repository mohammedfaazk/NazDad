import React from 'react';
import { Text } from 'react-native';

const iconMap = {
  'home': '🏠',
  'home-outline': '🏠',
  'car': '🚗',
  'car-outline': '🚗',
  'cart': '🛒',
  'cart-outline': '🛒',
  'account': '👤',
  'account-outline': '👤',
  'chevron-right': '▶',
  'chevron-down': '▼',
  'chevron-up': '▲',
  'chevron-left': '◀',
  'close': '✕',
  'magnify': '🔍',
  'menu': '☰',
  'dots-vertical': '⋮',
  'plus': '+',
  'minus': '-',
  'heart': '❤',
  'heart-outline': '♡',
  'star': '⭐',
  'star-outline': '☆',
  'check': '✓',
  'alert-circle': '⚠',
  'information': 'ℹ',
  'lock': '🔒',
  'eye': '👁',
  'eye-off': '👁‍🗨',
};

const MockIcon = ({ name, size = 24, color = '#000', style, ...props }) => {
  const emoji = iconMap[name] || '?';
  
  return (
    <Text
      {...props}
      style={[
        {
          fontSize: size,
          color: color,
          textAlign: 'center',
          lineHeight: size,
          width: size,
          height: size,
        },
        style,
      ]}
    >
      {emoji}
    </Text>
  );
};

export default MockIcon;