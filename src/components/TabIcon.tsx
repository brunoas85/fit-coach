import Svg, { Circle, Path } from 'react-native-svg';

export type TabIconName = 'entrenamiento' | 'historial' | 'objetivos' | 'anatomia' | 'nutricion';

type TabIconProps = {
  name: TabIconName;
  color: string;
  size?: number;
};

/** Íconos de línea para las tabs, dibujados con react-native-svg. */
export default function TabIcon({ name, color, size = 24 }: TabIconProps) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {name === 'entrenamiento' && <Path d="M2 19 L8.5 7 L12.5 14 L15.5 9.5 L22 19 Z" />}
      {name === 'historial' && (
        <>
          <Circle cx={12} cy={12} r={9} />
          <Path d="M12 7 V12 L15.5 14" />
        </>
      )}
      {name === 'objetivos' && <Path d="M6 21 V4 M6 4 H18 L15 8.5 L18 13 H6" />}
      {name === 'anatomia' && (
        <>
          <Circle cx={12} cy={5} r={2.5} />
          <Path d="M5 10.5 H19 M12 10.5 V15 M12 15 L8.5 21 M12 15 L15.5 21" />
        </>
      )}
      {name === 'nutricion' && (
        <>
          <Path d="M12 8 C8 5 4 8 4.5 13 C5 18 8.5 21.5 12 20 C15.5 21.5 19 18 19.5 13 C20 8 16 5 12 8 Z" />
          <Path d="M12 8 C12 5 13 3.5 15 2.5" />
        </>
      )}
    </Svg>
  );
}
