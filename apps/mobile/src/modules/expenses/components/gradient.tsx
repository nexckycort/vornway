import { useId } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

export function GradientFill({
  colors,
  direction,
}: {
  colors: readonly string[];
  direction: 'horizontal' | 'vertical';
}) {
  const id = useId();
  return (
    <Svg style={StyleSheet.absoluteFill}>
      <Defs>
        <LinearGradient
          id={id}
          x1="0"
          y1="0"
          x2={direction === 'horizontal' ? '1' : '0'}
          y2={direction === 'horizontal' ? '0' : '1'}
        >
          {colors.map((color, index) => (
            <Stop
              key={color}
              offset={index / Math.max(colors.length - 1, 1)}
              stopColor={color}
            />
          ))}
        </LinearGradient>
      </Defs>
      <Rect width="100%" height="100%" fill={`url(#${id})`} />
    </Svg>
  );
}
