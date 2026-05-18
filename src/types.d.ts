declare module 'tokml' {
  function tokml(geojson: any, options?: any): string;
  export default tokml;
}

declare module 'react-leaflet-draw' {
  import { FeatureGroup } from 'react-leaflet';
  import { ControlPosition } from 'leaflet';
  
  export interface EditControlProps {
    position?: ControlPosition;
    onCreated?: (e: any) => void;
    onEdited?: (e: any) => void;
    onDeleted?: (e: any) => void;
    onMounted?: (e: any) => void;
    onEditStart?: (e: any) => void;
    onEditStop?: (e: any) => void;
    onDeleteStart?: (e: any) => void;
    onDeleteStop?: (e: any) => void;
    draw?: any;
    edit?: any;
  }
  
  export const EditControl: React.FC<EditControlProps>;
}

declare module '*.png' {
  const value: string;
  export default value;
}
