import type { ImageSourcePropType } from 'react-native';

import type { AvatarKey } from '@/types/medical';

export const PROFESSIONAL_AVATARS: Record<AvatarKey, ImageSourcePropType> = {
  'prof-medicina-1': require('../../assets/professionals/prof-medicina-1.png'),
  'prof-medicina-2': require('../../assets/professionals/prof-medicina-2.png'),
  'prof-pediatria-1': require('../../assets/professionals/prof-pediatria-1.png'),
  'prof-pediatria-2': require('../../assets/professionals/prof-pediatria-2.png'),
  'prof-dermatologia-1': require('../../assets/professionals/prof-dermatologia-1.png'),
  'prof-dermatologia-2': require('../../assets/professionals/prof-dermatologia-2.png'),
  'prof-traumatologia-1': require('../../assets/professionals/prof-traumatologia-1.png'),
  'prof-traumatologia-2': require('../../assets/professionals/prof-traumatologia-2.png'),
  'prof-cardiologia-1': require('../../assets/professionals/prof-cardiologia-1.png'),
  'prof-cardiologia-2': require('../../assets/professionals/prof-cardiologia-2.png'),
};

export function getProfessionalAvatar(avatarKey: AvatarKey): ImageSourcePropType {
  return PROFESSIONAL_AVATARS[avatarKey];
}
