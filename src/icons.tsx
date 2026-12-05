import Svg, { Circle, Path, Rect } from 'react-native-svg';

export type IconName =
  | 'bell' | 'cat' | 'chevron' | 'bowl' | 'heart' | 'refresh' | 'syringe' | 'pill'
  | 'upload' | 'calendar' | 'sparkle' | 'send' | 'crown' | 'home' | 'bag' | 'user' | 'box' | 'ball';

type Props = { name: IconName; size?: number; color?: string; stroke?: number };

export default function Icon({ name, size = 22, color = '#2B2A28', stroke = 2 }: Props) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none' as const,
    stroke: color,
    strokeWidth: stroke,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  switch (name) {
    case 'bell':
      return (
        <Svg {...common}>
          <Path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
          <Path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
        </Svg>
      );
    case 'cat':
      return (
        <Svg {...common}>
          <Path d="M4 4l3 4M20 4l-3 4" />
          <Path d="M4 4v7a8 8 0 0 0 16 0V4" />
          <Circle cx="9" cy="12" r="0.8" />
          <Circle cx="15" cy="12" r="0.8" />
          <Path d="M11 15.5h2" />
        </Svg>
      );
    case 'chevron':
      return (
        <Svg {...common}>
          <Path d="M9 6l6 6-6 6" />
        </Svg>
      );
    case 'bowl':
      return (
        <Svg {...common}>
          <Path d="M3 11h18a9 9 0 0 1-18 0z" />
          <Path d="M7 7c0-2 2-2 2-4M12 7c0-2 2-2 2-4" />
        </Svg>
      );
    case 'heart':
      return (
        <Svg {...common}>
          <Path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 12 5.5 5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7z" />
          <Path d="M12 9v6M9 12h6" />
        </Svg>
      );
    case 'refresh':
      return (
        <Svg {...common}>
          <Path d="M3 12a9 9 0 0 1 15-6.7L21 8" />
          <Path d="M21 3v5h-5" />
        </Svg>
      );
    case 'syringe':
      return (
        <Svg {...common}>
          <Path d="M18 2l4 4M17 7l3-3M19 9 8.7 19.3a2.4 2.4 0 0 1-3.4 0l-.6-.6a2.4 2.4 0 0 1 0-3.4L15 5" />
          <Path d="M9 11l4 4M5 19l-3 3" />
        </Svg>
      );
    case 'pill':
      return (
        <Svg {...common}>
          <Rect x="3" y="8" width="18" height="8" rx="4" transform="rotate(-45 12 12)" />
          <Path d="M9.2 9.2l5.6 5.6" />
        </Svg>
      );
    case 'upload':
      return (
        <Svg {...common}>
          <Path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <Path d="M17 8l-5-5-5 5M12 3v12" />
        </Svg>
      );
    case 'calendar':
      return (
        <Svg {...common}>
          <Rect x="3" y="4" width="18" height="18" rx="3" />
          <Path d="M16 2v4M8 2v4M3 10h18" />
        </Svg>
      );
    case 'sparkle':
      return (
        <Svg {...common}>
          <Path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" />
          <Path d="M19 17v4M17 19h4" />
        </Svg>
      );
    case 'send':
      return (
        <Svg {...common}>
          <Path d="M5 12h14M13 6l6 6-6 6" />
        </Svg>
      );
    case 'crown':
      return (
        <Svg {...common}>
          <Path d="M3 7l4.5 4L12 4l4.5 7L21 7l-2 12H5z" />
        </Svg>
      );
    case 'home':
      return (
        <Svg {...common}>
          <Path d="M3 10l9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        </Svg>
      );
    case 'bag':
      return (
        <Svg {...common}>
          <Path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
          <Path d="M3 6h18M16 10a4 4 0 0 1-8 0" />
        </Svg>
      );
    case 'user':
      return (
        <Svg {...common}>
          <Circle cx="12" cy="8" r="4" />
          <Path d="M4 21a8 8 0 0 1 16 0" />
        </Svg>
      );
    case 'box':
      return (
        <Svg {...common}>
          <Path d="M6 3h12l1 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V8z" />
          <Path d="M5 8h14M10 13h4" />
        </Svg>
      );
    case 'ball':
      return (
        <Svg {...common}>
          <Circle cx="12" cy="12" r="8" />
          <Path d="M5 9c4 2 10 2 14 0M5 15c4-2 10-2 14 0" />
        </Svg>
      );
  }
}
