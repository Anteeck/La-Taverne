const avatarMap: Record<string, any> = {
  avatar1: require('../../assets/avatars/avatar1.png'),
  avatar2: require('../../assets/avatars/avatar2.png'),
  avatar3: require('../../assets/avatars/avatar3.png'),
  avatar4: require('../../assets/avatars/avatar4.png'),
  avatar5: require('../../assets/avatars/avatar5.png'),
  avatar6: require('../../assets/avatars/avatar6.png'),
  avatar7: require('../../assets/avatars/avatar7.png'),
  avatar8: require('../../assets/avatars/avatar8.png'),
  avatar9: require('../../assets/avatars/avatar9.png'),
  avatar10: require('../../assets/avatars/avatar10.png'),
  avatar11: require('../../assets/avatars/avatar11.png'),
  avatar12: require('../../assets/avatars/avatar12.png'),
  avatar13: require('../../assets/avatars/avatar13.png'),
  avatar14: require('../../assets/avatars/avatar14.png'),
  avatar15: require('../../assets/avatars/avatar15.png'),
  avatar16: require('../../assets/avatars/avatar16.png'),
  avatar17: require('../../assets/avatars/avatar17.png'),
  avatar18: require('../../assets/avatars/avatar18.png'),
  avatar19: require('../../assets/avatars/avatar19.png'),
  avatar20: require('../../assets/avatars/avatar20.png'),
};

export const AVATAR_KEYS = Object.keys(avatarMap);

export function getAvatarSource(key: string): any {
  return avatarMap[key] ?? null;
}
