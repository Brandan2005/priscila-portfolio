// src/lib/roleSync.ts
// Las reglas de Firestore saben "quién sos" a través de un puntero user_roles/{authUid}
// que apunta a tu perfil en users/ (el id de ese perfil no coincide con el uid de Auth).
// Lo escribimos al iniciar sesión, una vez por sesión del navegador. Las reglas lo aceptan
// únicamente si el perfil apuntado ya tiene tu auth_uid, así que no sirve para hacerse
// pasar por otro. El rol y el estado nunca se copian: se leen en vivo del perfil.
import { doc, setDoc } from 'firebase/firestore';
import { db } from './firebase';

const flagKey = (authUid: string) => `lared:role-pointer:${authUid}`;

export const ensureRolePointer = async (authUid: string, profileId: string): Promise<void> => {
  try {
    if (sessionStorage.getItem(flagKey(authUid)) === profileId) return;
  } catch { /* storage bloqueado: escribimos igual */ }

  try {
    await setDoc(doc(db, 'user_roles', authUid), { uid: profileId });
    try { sessionStorage.setItem(flagKey(authUid), profileId); } catch { /* ignorar */ }
  } catch (err) {
    // No bloquea el login: el perfil igual se carga (se lee por auth_uid); solo fallarían
    // las pantallas que dependen del rol, y el próximo ingreso lo reintenta.
    console.warn('No se pudo registrar el puntero de rol:', err);
  }
};
