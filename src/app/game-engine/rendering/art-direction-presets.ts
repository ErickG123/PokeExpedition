import { CoreBiomeKind } from '../procedural';
import { VisualArtProfile } from './art-direction.model';

export const VISUAL_ART_PROFILES: Readonly<Record<string, VisualArtProfile>> = {
  forest: {
    biomeKind: 'forest',
    skyColorHex: '#7cb58e',
    fogColorHex: '#9ac9a6',
    fogNear: 24,
    fogFar: 58,
    hemiSkyHex: '#edf9e6',
    hemiGroundHex: '#524432',
    hemiIntensity: 1.2,
    sunColorHex: '#fff4d6',
    sunIntensity: 1.65,
    exposure: 1.08,
    contactShadowOpacity: 0.42,
  },
  cave: {
    biomeKind: 'cave',
    skyColorHex: '#1f253b',
    fogColorHex: '#252c45',
    fogNear: 20,
    fogFar: 52,
    hemiSkyHex: '#b8c4ff',
    hemiGroundHex: '#2c2738',
    hemiIntensity: 0.95,
    sunColorHex: '#d4e2ff',
    sunIntensity: 1.2,
    exposure: 1.02,
    contactShadowOpacity: 0.48,
  },
  coast: {
    biomeKind: 'coast',
    skyColorHex: '#9ad0ec',
    fogColorHex: '#b8e1f5',
    fogNear: 26,
    fogFar: 62,
    hemiSkyHex: '#f0faff',
    hemiGroundHex: '#7a694e',
    hemiIntensity: 1.25,
    sunColorHex: '#fff8e3',
    sunIntensity: 1.75,
    exposure: 1.1,
    contactShadowOpacity: 0.38,
  },
};

export function getVisualArtProfile(kind: CoreBiomeKind): VisualArtProfile {
  return VISUAL_ART_PROFILES[kind] ?? VISUAL_ART_PROFILES['forest'];
}
