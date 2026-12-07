import { CoreBiomeKind } from '../procedural';

export interface VisualArtProfile {
  readonly biomeKind: CoreBiomeKind;
  readonly skyColorHex: string;
  readonly fogColorHex: string;
  readonly fogNear: number;
  readonly fogFar: number;
  readonly hemiSkyHex: string;
  readonly hemiGroundHex: string;
  readonly hemiIntensity: number;
  readonly sunColorHex: string;
  readonly sunIntensity: number;
  readonly exposure: number;
  readonly contactShadowOpacity: number;
}
