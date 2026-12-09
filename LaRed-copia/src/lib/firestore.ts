// src/lib/firestore.ts
import {
  collection,
  doc,
  getDoc,
  getDocs,
  updateDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  Timestamp,
  onSnapshot,
  type QueryConstraint,
  addDoc,
  setDoc,
  deleteDoc,
  arrayUnion,
} from 'firebase/firestore';
import { db, auth } from './firebase';
import type { AppUser, Generator, Service, ContactMessage, StockItem, CatalogProduct } from '../types';

// ─── USERS ────────────────────────────────────────────────────────────────────
export const getUser = async (uid: string): Promise<AppUser | null> => {
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? ({ uid: snap.id, ...snap.data() } as AppUser) : null;
};

export const getUserByAuthUid = async (authUid: string): Promise<AppUser | null> => {
  // El doc del usuario casi nunca tiene el mismo id que su auth uid (ver auth_uid más abajo),
  // así que este intento especulativo puede quedar denegado por las reglas de seguridad —
  // eso es esperado, no un error real, seguimos con el resto de los intentos.
  try {
    const directUser = await getUser(authUid);
    if (directUser) return directUser;
  } catch { /* no es mi doc, seguimos */ }

  try {
    const snap = await getDocs(query(collection(db, 'users'), where('auth_uid', '==', authUid), where('estado', '==', 'activo')));
    if (!snap.empty) return { uid: snap.docs[0].id, ...snap.docs[0].data() } as AppUser;
  } catch { /* sin permiso todavía (no debería pasar una vez logueado, pero por las dudas) */ }

  try {
    const authUser = auth.currentUser;
    if (authUser?.email) {
      const emailSnap = await getDocs(query(collection(db, 'users'), where('email', '==', authUser.email), where('estado', '==', 'activo')));
      if (!emailSnap.empty) {
        const docId = emailSnap.docs[0].id;
        updateDoc(doc(db, 'users', docId), { auth_uid: authUid }).catch(() => {});
        return { uid: docId, ...emailSnap.docs[0].data(), auth_uid: authUid } as AppUser;
      }
    }
  } catch { /* esta consulta por email requiere permiso de admin bajo las reglas actuales */ }

  return null;
};

export const getPendingUserByEmail = async (email: string): Promise<AppUser | null> => {
  const snap = await getDocs(query(collection(db, 'users'), where('email', '==', email), where('estado', '==', 'pendiente')));
  return snap.empty ? null : ({ uid: snap.docs[0].id, ...snap.docs[0].data() } as AppUser);
};

export const createUser = async (uid: string, data: Omit<AppUser, 'uid' | 'created_at'> & { estado?: AppUser['estado'] }) => {
  const estado = data.estado || 'activo';
  await updateDoc(doc(db, 'users', uid), { ...data, estado, created_at: serverTimestamp() }).catch(async () => {
    await setDoc(doc(db, 'users', uid), { ...data, estado, created_at: new Date().toISOString() });
  });
};

export const getUsers = async (rol?: string, includePending = true): Promise<AppUser[]> => {
  const constraints: QueryConstraint[] = [];
  if (includePending) {
    constraints.push(where('estado', 'in', ['activo', 'pendiente']));
  } else {
    constraints.push(where('estado', '==', 'activo'));
  }
  if (rol) constraints.push(where('rol', '==', rol));
  const snap = await getDocs(query(collection(db, 'users'), ...constraints));
  const users = snap.docs.map((d) => ({ uid: d.id, ...d.data() } as AppUser));
  return users.sort((a, b) => (a.nombre || '').localeCompare(b.nombre || ''));
};

export const updateUser = async (uid: string, data: Partial<AppUser>) => {
  await updateDoc(doc(db, 'users', uid), { ...data, updated_at: serverTimestamp() });
};

// ─── GENERATORS ───────────────────────────────────────────────────────────────
export const getGenerator = async (id: string): Promise<Generator | null> => {
  const snap = await getDoc(doc(db, 'generators', id));
  return snap.exists() ? ({ id: snap.id, ...snap.data() } as Generator) : null;
};

export const getGenerators = async (ownerId?: string): Promise<Generator[]> => {
  const constraints: QueryConstraint[] = [];
  if (ownerId) constraints.unshift(where('owner_id', '==', ownerId));
  const snap = await getDocs(query(collection(db, 'generators'), ...constraints));
  const generators = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Generator));
  return generators.sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime());
};

export const createGenerator = async (data: Omit<Generator, 'id' | 'estado'>) => {
  const ref = await addDoc(collection(db, 'generators'), {
    ...data,
    estado: 'disponible',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });
  return ref.id;
};

export const updateGenerator = async (id: string, data: Partial<Generator>) => {
  await updateDoc(doc(db, 'generators', id), { ...data, updated_at: serverTimestamp() });
};

/**
 * Transfiere un equipo a un nuevo propietario (cliente u empresa).
 * - Actualiza owner_id / owner_nombre
 * - Marca el equipo como 'usado'
 * - Guarda el historial del propietario anterior con fecha de salida
 * @param nuevoOwnerId  Vacío = "vuelve a la empresa" (stock interno)
 */
export const transferirEquipo = async (
  generatorId: string,
  anteriorOwnerId: string,
  anteriorOwnerNombre: string,
  nuevoOwnerId: string,
  nuevoOwnerNombre: string,
) => {
  const entrada = {
    uid: anteriorOwnerId,
    nombre: anteriorOwnerNombre,
    fecha_salida: new Date().toISOString(),
  };
  await updateDoc(doc(db, 'generators', generatorId), {
    owner_id: nuevoOwnerId || null,
    owner_nombre: nuevoOwnerNombre || '',
    condicion: 'usado',
    historial_propietarios: arrayUnion(entrada),
    estado: nuevoOwnerId ? 'entregado' : 'disponible',
    updated_at: serverTimestamp(),
  });
};


export const subscribeGenerators = (ownerId: string | null, callback: (gens: Generator[]) => void) => {
  const constraints: QueryConstraint[] = [];
  if (ownerId) constraints.unshift(where('owner_id', '==', ownerId));
  return onSnapshot(query(collection(db, 'generators'), ...constraints), (snap) => {
    const gens = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Generator));
    callback(gens.sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()));
  });
};

// ─── CATALOG ──────────────────────────────────────────────────────────────────
export const getCatalogProducts = async (onlyVisible = false): Promise<CatalogProduct[]> => {
  const constraints: QueryConstraint[] = [];
  if (onlyVisible) constraints.push(where('visible_publico', '==', true));
  const snap = await getDocs(query(collection(db, 'catalog'), ...constraints));
  const products = snap.docs.map((d) => ({ id: d.id, ...d.data() } as CatalogProduct));
  return products.sort((a, b) => a.modelo.localeCompare(b.modelo));
};

export const createCatalogProduct = async (data: Omit<CatalogProduct, 'id'>) => {
  // precio_interno nunca se persiste en el doc público, aunque venga en el payload.
  const { precio_interno, ...publicData } = data;
  const ref = await addDoc(collection(db, 'catalog'), publicData);
  if (precio_interno != null) await setCatalogPrice(ref.id, precio_interno);
  return ref.id;
};

export const updateCatalogProduct = async (id: string, data: Partial<CatalogProduct>) => {
  const { precio_interno, ...publicData } = data;
  await updateDoc(doc(db, 'catalog', id), publicData);
  if ('precio_interno' in data) await setCatalogPrice(id, precio_interno);
};

export const deleteCatalogProduct = async (id: string) => {
  await deleteDoc(doc(db, 'catalog', id));
  await deleteDoc(doc(db, 'catalog_admin', id)).catch(() => {});
};

// Precio interno: se guarda en una colección separada (solo admin puede leerla/escribirla)
// para que nunca viaje en el mismo documento que lee el catálogo público.
export const getCatalogPrices = async (): Promise<Record<string, number>> => {
  const snap = await getDocs(collection(db, 'catalog_admin'));
  const prices: Record<string, number> = {};
  snap.docs.forEach((d) => {
    const v = d.data().precio_interno;
    if (typeof v === 'number') prices[d.id] = v;
  });
  return prices;
};

export const setCatalogPrice = async (id: string, precio_interno: number | undefined) => {
  if (precio_interno == null || Number.isNaN(precio_interno)) {
    await deleteDoc(doc(db, 'catalog_admin', id)).catch(() => {});
    return;
  }
  await setDoc(doc(db, 'catalog_admin', id), { precio_interno, updated_at: serverTimestamp() });
};

// ─── SERVICES ─────────────────────────────────────────────────────────────────
export const getService = async (id: string): Promise<Service | null> => {
  const snap = await getDoc(doc(db, 'services', id));
  return snap.exists() ? ({ id: snap.id, ...snap.data() } as Service) : null;
};

export const getServices = async (filters?: { generator_id?: string; tecnico_id?: string; cliente_id?: string }): Promise<Service[]> => {
  const constraints: QueryConstraint[] = [];
  if (filters?.generator_id) constraints.push(where('generator_id', '==', filters.generator_id));
  if (filters?.cliente_id) constraints.push(where('cliente_id', '==', filters.cliente_id));
  // tecnico_id filter: support both old field and new array field
  if (filters?.tecnico_id) constraints.push(where('tecnico_ids', 'array-contains', filters.tecnico_id));
  const snap = await getDocs(query(collection(db, 'services'), ...constraints));
  const services = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Service));
  return services.sort((a, b) => new Date(b.fecha || b.created_at || 0).getTime() - new Date(a.fecha || a.created_at || 0).getTime());
};

export const createService = async (data: Omit<Service, 'id'>) => {
  const ref = await addDoc(collection(db, 'services'), {
    ...data,
    created_at: serverTimestamp(),
    updated_at: serverTimestamp(),
  });
  return ref.id;
};

export const updateService = async (id: string, data: Partial<Service>) => {
  await updateDoc(doc(db, 'services', id), { ...data, updated_at: serverTimestamp() });
};

export const subscribeServices = (filters: { tecnico_id?: string; cliente_id?: string }, callback: (services: Service[]) => void) => {
  const constraints: QueryConstraint[] = [];
  if (filters.tecnico_id) constraints.push(where('tecnico_ids', 'array-contains', filters.tecnico_id));
  if (filters.cliente_id) constraints.push(where('cliente_id', '==', filters.cliente_id));
  return onSnapshot(query(collection(db, 'services'), ...constraints), (snap) => {
    const services = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Service));
    callback(services.sort((a, b) => new Date(b.fecha || b.created_at || 0).getTime() - new Date(a.fecha || a.created_at || 0).getTime()));
  });
};

// ─── CONTACT MESSAGES ─────────────────────────────────────────────────────────
export const createContactMessage = async (data: Omit<ContactMessage, 'id' | 'leido' | 'created_at'>) => {
  await addDoc(collection(db, 'contactos'), {
    ...data,
    leido: false,
    created_at: serverTimestamp(),
  });
};

export const getContactMessages = async (): Promise<ContactMessage[]> => {
  const snap = await getDocs(collection(db, 'contactos'));
  const msgs = snap.docs.map((d) => ({ id: d.id, ...d.data() } as ContactMessage));
  return msgs.sort((a, b) => {
    const ta = typeof a.created_at === 'string' ? new Date(a.created_at).getTime() : (a.created_at as any)?.toMillis?.() ?? 0;
    const tb = typeof b.created_at === 'string' ? new Date(b.created_at).getTime() : (b.created_at as any)?.toMillis?.() ?? 0;
    return tb - ta;
  });
};

export const markMessageRead = async (id: string) => {
  await updateDoc(doc(db, 'contactos', id), { leido: true });
};

// ─── STOCK (insumos/repuestos) ────────────────────────────────────────────────
export const getStock = async (): Promise<StockItem[]> => {
  const snap = await getDocs(collection(db, 'stock'));
  const items = snap.docs.map((d) => ({ id: d.id, ...d.data() } as StockItem));
  return items.sort((a, b) => (a.nombre || '').localeCompare(b.nombre || ''));
};

export const updateStock = async (id: string, data: Partial<StockItem>) => {
  await updateDoc(doc(db, 'stock', id), { ...data, updated_at: serverTimestamp() });
};

export const createStockItem = async (data: Omit<StockItem, 'id'>) => {
  await addDoc(collection(db, 'stock'), { ...data, created_at: serverTimestamp(), updated_at: serverTimestamp() });
};



// ─── HELPERS ──────────────────────────────────────────────────────────────────
export const tsToString = (ts: Timestamp | string | undefined): string => {
  if (!ts) return '';
  if (typeof ts === 'string') return ts;
  return ts.toDate().toISOString();
};
