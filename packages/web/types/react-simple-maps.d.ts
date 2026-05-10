declare module 'react-simple-maps' {
  import type { CSSProperties, ReactNode, MouseEvent, KeyboardEvent } from 'react';

  export interface ProjectionConfig {
    center?: [number, number];
    scale?: number;
    rotate?: [number, number, number?];
    parallels?: [number, number];
  }

  export interface ComposableMapProps {
    projection?: string;
    projectionConfig?: ProjectionConfig;
    width?: number;
    height?: number;
    className?: string;
    style?: CSSProperties;
    children?: ReactNode;
  }

  export interface GeographyData {
    rsmKey: string;
    properties: Record<string, unknown>;
    [key: string]: unknown;
  }

  export interface GeographiesProps {
    geography: string | object;
    children: (params: { geographies: GeographyData[] }) => ReactNode;
  }

  export interface GeographyStateStyle {
    fill?: string;
    stroke?: string;
    strokeWidth?: number;
    outline?: string;
    transition?: string;
    transform?: string;
    filter?: string;
    cursor?: string;
    opacity?: number;
    zIndex?: number;
  }

  export interface GeographyProps {
    geography: GeographyData;
    onMouseEnter?: (e: MouseEvent<SVGPathElement>) => void;
    onMouseMove?: (e: MouseEvent<SVGPathElement>) => void;
    onMouseLeave?: (e: MouseEvent<SVGPathElement>) => void;
    onClick?: (e: MouseEvent<SVGPathElement>) => void;
    onFocus?: (e: React.FocusEvent<SVGPathElement>) => void;
    onBlur?: (e: React.FocusEvent<SVGPathElement>) => void;
    onKeyDown?: (e: KeyboardEvent<SVGPathElement>) => void;
    tabIndex?: number;
    role?: string;
    'aria-label'?: string;
    style?: {
      default?: GeographyStateStyle;
      hover?: GeographyStateStyle;
      pressed?: GeographyStateStyle;
    };
  }

  export const ComposableMap: React.FC<ComposableMapProps>;
  export const Geographies: React.FC<GeographiesProps>;
  export const Geography: React.FC<GeographyProps>;
}
