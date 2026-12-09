// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getStorage, ref as storageRef, uploadBytes, getDownloadURL } from "firebase/storage";
import { getAnalytics } from "firebase/analytics";
import { 
  getDatabase, 
  ref, 
  get, 
  set, 
  push, 
  update, 
  remove, 
  query, 
  orderByChild, 
  equalTo,
  onValue
} from "firebase/database";
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  onAuthStateChanged, 
  signOut,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  verifyPasswordResetCode,
  confirmPasswordReset,
  updateProfile
} from "firebase/auth";


// Your web app's Firebase configuration
// Copia demo: sin configuración real. "firebase/*" apunta a un Firebase simulado local (ver vite.config.js).
const firebaseConfig = {};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const db = getDatabase(app);
const auth = getAuth(app);
const storage = getStorage(app);

export { app, db, analytics, auth, storage, onAuthStateChanged, updateProfile };

// Servidor de funciones (Cloud Run): pagos, recuperación de contraseña y cambio de mail por el admin
export const API_BASE = 'https://demo.invalid'; // en la demo no hay servidor: las llamadas se simulan

// --- Auth Functions --- //

export const googleProvider = new GoogleAuthProvider();

export async function loginWithGoogle() {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;
    
    // Check if user exists in RTDB
    const userRef = ref(db, `users/${user.uid}`);
    const userSnap = await get(userRef);
    
    if (!userSnap.exists()) {
      // Create new user with default role 'cliente'
      await set(userRef, {
        name: user.displayName?.split(' ')[0] || '',
        lastName: user.displayName?.split(' ').slice(1).join(' ') || '',
        email: user.email,
        phone: '', // Placeholder, should be completed in profile
        birthdate: '', // Placeholder
        role: 'cliente',
        createdAt: new Date().toISOString()
      });
    }
    return user;
  } catch (error) {
    console.error("Error signing in with Google:", error);
    return null; // Don't throw to distinguish UI cancels
  }
}

export async function loginWithEmail(email, password) {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return userCredential.user;
  } catch (error) {
    console.error("Error email login:", error);
    throw error;
  }
}

export async function registerWithEmail(email, password, name, lastName, phone, birthdate) {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    
    // Save to RTDB
    const userRef = ref(db, `users/${user.uid}`);
    await set(userRef, {
      name: name || '',
      lastName: lastName || '',
      email: email,
      phone: phone || '',
      birthdate: birthdate || '',
      role: 'cliente',
      createdAt: new Date().toISOString()
    });
    
    return user;
  } catch (error) {
    console.error("Error registering:", error);
    throw error;
  }
}

// Recuperar contraseña: el pedido del mail lo hace la función del servidor (ver functions/passwordReset.js).
// Acá solo se validan y usan los códigos del link que llega por mail.
export async function verifyResetCode(code) {
  return await verifyPasswordResetCode(auth, code); // devuelve el mail de la cuenta
}

export async function confirmReset(code, newPassword) {
  await confirmPasswordReset(auth, code, newPassword);
  return true;
}

export async function logoutUser() {
  try {
    await signOut(auth);
    return true;
  } catch (error) {
    console.error("Error signing out:", error);
    return false;
  }
}

export function getCurrentUser() {
  return auth.currentUser;
}

// --- API Functions (Realtime Database) --- //

// Get all services
export async function getServices() {
  try {
    const servicesRef = ref(db, 'services');
    const snapshot = await get(servicesRef);
    if (snapshot.exists()) {
      const data = snapshot.val();
      return Object.keys(data).map(key => ({ id: key, ...data[key] }));
    }
    return [];
  } catch (error) {
    console.error("Error fetching services:", error);
    return [];
  }
}

// Get user profile by ID
export async function getUserProfile(userId) {
  if (!userId) return null;
  try {
    const userRef = ref(db, `users/${userId}`);
    const snapshot = await get(userRef);
    if (snapshot.exists()) {
      return snapshot.val();
    } else {
      return null;
    }
  } catch (error) {
    console.error("Error fetching profile:", error);
    return null;
  }
}

// Update user profile
export async function updateUserProfile(userId = 'user123', profileData) {
  try {
    const userRef = ref(db, `users/${userId}`);
    await update(userRef, profileData);
    return true;
  } catch (error) {
    console.error("Error updating profile:", error);
    return false;
  }
}

// Create a new appointment
export async function createAppointment(appointmentData) {
  try {
    const apptsRef = ref(db, 'appointments');
    const newApptRef = push(apptsRef); // generate unique ID
    await set(newApptRef, {
      ...appointmentData,
      createdAt: new Date().toISOString()
    });
    return newApptRef.key;
  } catch (error) {
    console.error("Error creating appointment:", error);
    return null;
  }
}

// Get appointments for a user (Manual filtering to avoid index requirements)
export async function getUserAppointments(userId) {
  try {
    const apptsRef = ref(db, 'appointments');
    // Fetch all then filter client-side to avoid indexing issues if rules are not deployed
    const snapshot = await get(apptsRef);
    if (snapshot.exists()) {
      const data = snapshot.val();
      return Object.keys(data)
        .map(key => ({ id: key, ...data[key] }))
        .filter(app => app.userId === userId);
    }
    return [];
  } catch (error) {
    console.error("Error fetching user appointments:", error);
    return [];
  }
}

// Get all appointments (Admin)
export async function getAllAppointments() {
  try {
    const apptsRef = ref(db, 'appointments');
    const snapshot = await get(apptsRef);
    if (snapshot.exists()) {
      const data = snapshot.val();
      return Object.keys(data).map(key => ({ id: key, ...data[key] }));
    }
    return [];
  } catch (error) {
    console.error("Error fetching all appointments:", error);
    return [];
  }
}

// REALTIME HOOKS
export function subscribeToUserAppointments(userId, callback) {
  const apptsRef = ref(db, 'appointments');
  return onValue(apptsRef, (snapshot) => {
    if (snapshot.exists()) {
      const data = snapshot.val();
      const list = Object.keys(data)
        .map(key => ({ id: key, ...data[key] }))
        .filter(app => app.userId === userId);
      callback(list);
    } else {
      callback([]);
    }
  });
}

export function subscribeToAllAppointments(callback) {
  const apptsRef = ref(db, 'appointments');
  return onValue(apptsRef, (snapshot) => {
    if (snapshot.exists()) {
      const data = snapshot.val();
      const list = Object.keys(data).map(key => ({ id: key, ...data[key] }));
      callback(list);
    } else {
      callback([]);
    }
  });
}

// Update appointment status (Admin)
export async function updateAppointmentStatus(appointmentId, newStatus) {
  try {
    const apptRef = ref(db, `appointments/${appointmentId}`);
    const updates = {};
    if (newStatus !== null) updates.status = newStatus;
    await update(apptRef, updates);
    return true;
  } catch (error) {
    console.error("Error updating appointment status:", error);
    return false;
  }
}

// Update appointment note (Employee)
export async function updateAppointmentNote(appointmentId, notes) {
  try {
    const apptRef = ref(db, `appointments/${appointmentId}`);
    await update(apptRef, { employeeNotes: notes });
    return true;
  } catch (error) {
    console.error("Error updating appointment note:", error);
    return false;
  }
}

// Get all users (Admin/Employee CRM)
export async function getAllUsers() {
  try {
    const usersRef = ref(db, 'users');
    const snapshot = await get(usersRef);
    if (snapshot.exists()) {
      const data = snapshot.val();
      return Object.keys(data).map(key => ({ uid: key, ...data[key] }));
    }
    return [];
  } catch (error) {
    console.error("Error fetching all users:", error);
    return [];
  }
}

// Update client private info (Employee only)
export async function updateClientPrivateInfo(userId, privateData) {
  try {
    const userRef = ref(db, `users/${userId}/privateMetadata`);
    await update(userRef, {
      ...privateData,
      updatedAt: new Date().toISOString()
    });
    return true;
  } catch (error) {
    console.error("Error updating private info:", error);
    return false;
  }
}

// Blocked Slots management
export async function addBlockedSlot(slotData) {
  try {
    const blockedRef = ref(db, 'blocked_slots');
    const newSlotRef = push(blockedRef);
    await set(newSlotRef, {
      ...slotData,
      createdAt: new Date().toISOString()
    });
    return newSlotRef.key;
  } catch (error) {
    console.error("Error adding blocked slot:", error);
    return null;
  }
}

export async function getBlockedSlots() {
  try {
    const blockedRef = ref(db, 'blocked_slots');
    const snapshot = await get(blockedRef);
    if (snapshot.exists()) {
      const data = snapshot.val();
      return Object.keys(data).map(key => ({ id: key, ...data[key] }));
    }
    return [];
  } catch (error) {
    console.error("Error fetching blocked slots:", error);
    return [];
  }
}

// Advanced Blocked Schedules (New Node)
export async function addBlockedSchedule(data) {
  try {
    const blockedRef = ref(db, 'blocked_schedules');
    const newRef = push(blockedRef);
    await set(newRef, {
      ...data,
      createdAt: new Date().toISOString()
    });
    return newRef.key;
  } catch (error) {
    console.error("Error adding blocked schedule:", error);
    return null;
  }
}

// Registros de asistencia (llegadas tarde / faltas) cargados por administración. Incluye los anulados (voided).
export async function getAttendanceLog() {
  try {
    const snapshot = await get(ref(db, 'attendance_log'));
    if (snapshot.exists()) {
      const data = snapshot.val();
      return Object.keys(data).map(key => ({ id: key, ...data[key] }));
    }
    return [];
  } catch (error) {
    console.error("Error fetching attendance log:", error);
    return [];
  }
}

export async function getBlockedSchedules() {
  try {
    const blockedRef = ref(db, 'blocked_schedules');
    const snapshot = await get(blockedRef);
    if (snapshot.exists()) {
      const data = snapshot.val();
      return Object.keys(data).map(key => ({ id: key, ...data[key] }));
    }
    return [];
  } catch (error) {
    console.error("Error fetching blocked schedules:", error);
    return [];
  }
}

export async function removeBlockedSchedule(id) {
  try {
    const slotRef = ref(db, `blocked_schedules/${id}`);
    await remove(slotRef);
    return true;
  } catch (error) {
    console.error("Error removing blocked schedule:", error);
    return false;
  }
}

export async function removeBlockedSlot(slotId) {
  try {
    const slotRef = ref(db, `blocked_slots/${slotId}`);
    await remove(slotRef);
    return true;
  } catch (error) {
    console.error("Error removing blocked slot:", error);
    return false;
  }
}

// Manual Client Creation (Employee/Admin)
export async function createClientRecord(clientData) {
  try {
    // Generate a temporary UID for manual clients who haven't logged in yet
    const newClientRef = push(ref(db, 'users'));
    await set(newClientRef, {
      ...clientData,
      role: 'cliente',
      isManual: true, // Tag to identify admin-created users
      createdAt: new Date().toISOString()
    });
    return newClientRef.key;
  } catch (error) {
    console.error("Error creating client record:", error);
    return null;
  }
}

// Gift Card Functions
export async function getGiftCardByCode(code) {
  try {
    const apptsRef = ref(db, 'appointments');
    const snapshot = await get(apptsRef);
    if (snapshot.exists()) {
      const data = snapshot.val();
      const cardId = Object.keys(data).find(k => 
        data[k].giftCardDetails && 
        data[k].giftCardDetails.code?.toUpperCase() === code.toUpperCase()
      );

      if (cardId) {
        const appointment = data[cardId];
        const PAID_STATUSES = ['confirmado', 'confirmed', 'approved', 'pagado'];
        return {
          id: cardId,
          code: appointment.giftCardDetails.code,
          amount: appointment.totalPrice || 0,
          sender: appointment.giftCardDetails.sender || 'StudioByLo',
          recipient: appointment.giftCardDetails.recipient || 'Cliente',
          message: appointment.giftCardDetails.message || '',
          isRedeemed: appointment.giftCardDetails.isRedeemed || false,
          isPaid: PAID_STATUSES.includes(appointment.status),
          createdAt: appointment.createdAt || null,
          clientName: appointment.userName || 'Cliente'
        };
      }
    }
    return null;
  } catch (error) {
    console.error("Error fetching gift card from appointments:", error);
    return null;
  }
}

export async function markGiftCardUsed(appointmentId) {
  try {
    const gcRef = ref(db, `appointments/${appointmentId}/giftCardDetails`);
    await update(gcRef, { 
      isRedeemed: true,
      redeemedAt: new Date().toISOString()
    });
    return true;
  } catch (error) {
    console.error("Error marking gift card as used in appointment:", error);
    return false;
  }
}

// Redeem Appointment Gift Card (deprecated or separate logic)
export async function redeemGiftCard(appointmentId) {
  try {
    const apptRef = ref(db, `appointments/${appointmentId}/giftCardDetails`);
    await update(apptRef, { isRedeemed: true });
    return true;
  } catch (error) {
    console.error("Error redeeming gift card:", error);
    return false;
  }
}

// --- ADMIN DASHBOARD FUNCTIONS --- //

export async function uploadAdminImage(file, path) {
  try {
    const sRef = storageRef(storage, path);
    await uploadBytes(sRef, file);
    return await getDownloadURL(sRef);
  } catch (error) {
    console.error("Error uploading image:", error);
    throw error;
  }
}

// Categories CRUD
export async function getCategories() {
  try {
    const snapshot = await get(ref(db, 'categories'));
    if (snapshot.exists()) {
      const data = snapshot.val();
      return Object.keys(data).map(key => ({ id: key, ...data[key] }));
    }
    return [];
  } catch (error) {
    console.error("Error fetching categories:", error);
    return [];
  }
}
export async function createCategory(catData) {
  const newRef = push(ref(db, 'categories'));
  await set(newRef, { ...catData, id: newRef.key });
  return newRef.key;
}
export async function updateCategory(id, catData) {
  await update(ref(db, `categories/${id}`), catData);
  return true;
}
export async function deleteCategory(id) {
  await remove(ref(db, `categories/${id}`));
  return true;
}

// Services Admin CRUD
export async function createAdminService(serviceData) {
  const newRef = push(ref(db, 'services'));
  await set(newRef, { ...serviceData, id: newRef.key });
  return newRef.key;
}
export async function updateAdminService(id, serviceData) {
  await update(ref(db, `services/${id}`), serviceData);
  return true;
}
export async function deleteAdminService(id) {
  await remove(ref(db, `services/${id}`));
  return true;
}

// Professionals CRUD
export async function getProfessionals() {
  try {
    const snapshot = await get(ref(db, 'professionals'));
    if (snapshot.exists()) {
      const data = snapshot.val();
      return Object.keys(data).map(key => ({ id: key, ...data[key] }));
    }
    return [];
  } catch (error) {
    console.error("Error fetching professionals:", error);
    return [];
  }
}
export async function createProfessional(profData) {
  const newRef = push(ref(db, 'professionals'));
  await set(newRef, { ...profData, id: newRef.key });
  return newRef.key;
}
export async function updateProfessional(id, profData) {
  await update(ref(db, `professionals/${id}`), profData);
  return true;
}
export async function deleteProfessional(id) {
  await remove(ref(db, `professionals/${id}`));
  return true;
}

// Colores de agenda por profesional: preserva los colores ya asignados históricamente
// y provee una paleta más amplia para auto-sugerir colores únicos a nuevas altas.
export const LEGACY_PROF_COLORS = {
  'Lorena': '#1E3A8A',
  'Daniela': '#3ece13ff',
  'Maritza': '#6B21A8',
  'Abril': '#BE123C',
  'Sofía': '#0F766E',
  'Paula': '#16ec93ff',
  'Zoe': '#f97316',
  'Virginia': '#EC4899'
};

export const PROF_COLOR_PALETTE = [
  '#1E3A8A', '#3ece13ff', '#6B21A8', '#BE123C', '#0F766E', '#16ec93ff', '#f97316', '#EC4899',
  '#0EA5E9', '#7C3AED', '#CA8A04', '#DB2777', '#4338CA', '#059669', '#B45309', '#0369A1',
  '#9D174D', '#65A30D', '#7E22CE', '#0D9488', '#C026D3', '#DC2626'
];

export function getNextAvailableColor(usedColors = []) {
  const used = new Set(usedColors.filter(Boolean).map(c => c.toLowerCase()));
  const free = PROF_COLOR_PALETTE.find(c => !used.has(c.toLowerCase()));
  if (free) return free;
  const hue = (usedColors.length * 47) % 360;
  return `hsl(${hue}, 65%, 40%)`;
}

// Resuelve el color de un profesional: usa el guardado, si no el histórico por nombre,
// y si no existe ninguno sugiere el primer color libre de la paleta (sin repetir con otros).
export function resolveProfessionalColor(prof, allProfs = []) {
  if (prof?.color) return prof.color;
  if (prof?.name && LEGACY_PROF_COLORS[prof.name]) return LEGACY_PROF_COLORS[prof.name];
  const used = allProfs
    .filter(p => p.id !== prof?.id)
    .map(p => p.color || LEGACY_PROF_COLORS[p.name])
    .filter(Boolean);
  return getNextAvailableColor(used);
}

// Admin Seeder
export async function seedAdminData() {
  const VALID_PROFS = ["Cualquiera", "Lorena", "Virginia", "Mariel", "Maritza", "Daniela", "Sofía", "Abril", "Olga", "Amaranta", "Priscilla", "Paula", "Zoe"];
  try {
    const catsSnap = await get(ref(db, 'categories'));
    const profsSnap = await get(ref(db, 'professionals'));
    
    if (!catsSnap.exists()) {
      const defaultCategories = ['Uñas', 'Peluquería', 'Masajes', 'Depilación Láser', 'Depilación con cera', 'Cosmetología', 'Cejas y Pestañas', 'Sol pleno', 'Podología', 'PRP'];
      const catsRef = ref(db, 'categories');
      for (const name of defaultCategories) {
        const newRef = push(catsRef);
        await set(newRef, { id: newRef.key, name, isHidden: false });
      }
      console.log('Categories seeded.');
    }

    if (!profsSnap.exists()) {
      const profsRef = ref(db, 'professionals');
      for (const name of VALID_PROFS) {
        if (name === "Cualquiera") continue;
        const newRef = push(profsRef);
        await set(newRef, {
          id: newRef.key,
          name,
          photoURL: '',
          categoriesAssigned: [],
          schedule: { start: '10:00', end: '20:00', days: ['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'] },
          exclusions: []
        });
      }
      console.log('Professionals seeded.');
    }
  } catch (error) {
    console.error("Error seeding admin data:", error);
  }
}

// --- GLOBAL MIGRATION SCRIPT ---
export async function runAdminMigration() {
  console.log("🚀 Iniciando migración de base de datos...");
  try {
    const catsRef = ref(db, 'categories');
    const catsSnap = await get(catsRef);
    if (!catsSnap.exists()) {
      console.log("➡️ 1. Creando categorías...");
      const categoriesList = ['Uñas', 'Peluquería', 'Depilación Láser', 'Cosmetología', 'Cejas y Pestañas', 'Masajes', 'Terapias Holisticas', 'Sol pleno', 'Podología'];
      for (const name of categoriesList) {
        const newRef = push(catsRef);
        await set(newRef, { id: newRef.key, name, isHidden: false });
      }
      console.log("✅ Categorías creadas.");
    }

    const servicesRef = ref(db, 'services');
    const srvSnap = await get(servicesRef);
    if (!srvSnap.exists()) {
      console.log("➡️ 2. Migrando servicios...");
      const initialServicesCopy = [
        { title: "Limpieza facial + biorreactivación + bioestimulación + hidratación profunda", category: "Cosmetología", duration: "45m", price: 49500, imageUrl: "https://i.pinimg.com/1200x/ab/12/07/ab12070a1206e48aab86203fa9f99eef.jpg", description: "Piel más sana, luminosa y cuidada." },
        { title: "Limpieza facial + dermaplaning + peptonas", category: "Cosmetología", duration: "45m", price: 46200, imageUrl: "https://i.pinimg.com/1200x/29/77/b0/2977b0c36bc5b3408a28f237ef1ee767.jpg", description: "Ideal para renovar tu piel y lograr un efecto tensor." },
        { title: "Limpieza facial profunda + dermaplaning + radiofrecuencia + hidratación", category: "Cosmetología", duration: "60m", price: 44000, imageUrl: "https://i.pinimg.com/1200x/c1/96/cc/c196cccb1c1d43a652da0e20601fbf94.jpg", description: "Completo tratamiento facial anti-age." },
        { title: "Tratamiento de acné", category: "Cosmetología", duration: "45m", price: 33000, imageUrl: "https://i.pinimg.com/1200x/31/5a/81/315a815a5f70a59ed0ecf9cd8e74a81e.jpg", description: "Tratamiento especializado para el control y mejora del acné." },
        { title: "Limpieza facial profunda", category: "Cosmetología", duration: "40m", price: 30800, imageUrl: "https://i.pinimg.com/1200x/cd/df/53/cddf5307b227c2f82cce7da23689f257.jpg", description: "Limpieza profunda para eliminar impurezas." },
        { title: "Soft gel", category: "Uñas", duration: "90m", price: 23000, imageUrl: "https://i.pinimg.com/1200x/a4/c8/17/a4c8178128ee3e911bdc0a76a5ebcceb.jpg", description: "Extensión de uñas con técnica soft gel." },
        { title: "Capping + esmaltado", category: "Uñas", duration: "90m", price: 16100, imageUrl: "https://i.pinimg.com/1200x/eb/64/ce/eb64ce8971f46f3a09cd02dd71b0ce70.jpg", description: "Refuerzo en la uña natural más esmaltado." },
        { title: "Esmaltado semi manos", category: "Uñas", duration: "60m", price: 15000, imageUrl: "https://i.pinimg.com/1200x/ca/91/92/ca9192931fc80c1df5c3bc2932f91b79.jpg", description: "Esmaltado semipermanente en manos." },
        { title: "Kapping gel (largo 1)", category: "Uñas", duration: "90m", price: 16100, imageUrl: "https://i.pinimg.com/736x/8f/c9/ed/8fc9edf0d8327ca226d9620ed733eb88.jpg", description: "" },
        { title: "Kapping gel (largo 2)", category: "Uñas", duration: "90m", price: 17200, imageUrl: "https://i.pinimg.com/736x/8f/c9/ed/8fc9edf0d8327ca226d9620ed733eb88.jpg", description: "" },
        { title: "Esculpidas acrílicas", category: "Uñas", duration: "120m", price: 25000, imageUrl: "https://i.pinimg.com/736x/c5/4a/01/c54a0149021d74c057cdbd075dc6bb44.jpg", description: "Extensión esculpida." },
        { title: "Masaje relajante cuerpo completo", category: "Masajes", duration: "60m", price: 33000, imageUrl: "https://i.pinimg.com/1200x/28/7f/70/287f70b4a72d7335ce82d5a229a43588.jpg", description: "Relajación total para cuerpo y mente." },
        { title: "Masaje descontracturante y relajante de espalda", category: "Masajes", duration: "45m", price: 27500, imageUrl: "https://i.pinimg.com/1200x/1c/b4/eb/1cb4eb5f782c5e5fb2e71f4ee758e578.jpg", description: "Alivia tensiones de cuello y espalda." },
        { title: "Drenaje Linfático", category: "Masajes", duration: "60m", price: 28000, imageUrl: "https://i.pinimg.com/736x/dd/b7/f8/ddb7f8c950d603a152e947d06ceabec2.jpg", description: "" },
        { title: "Perfilado de cejas + laminado", category: "Cejas y Pestañas", duration: "45m", price: 16500, imageUrl: "https://i.pinimg.com/1200x/90/a7/67/90a76746816db733fcd989bdeed5ddf9.jpg", description: "Diseño y laminado para cejas perfectas." },
        { title: "Lifting de pestañas", category: "Cejas y Pestañas", duration: "60m", price: 24200, imageUrl: "https://i.pinimg.com/1200x/77/ab/4b/77ab4b4b0e515d7e5d8d05541c4995f9.jpg", description: "Realza tu mirada naturalmente." },
        { title: "Microblading", category: "Cejas y Pestañas", duration: "120m", price: 80000, imageUrl: "https://i.pinimg.com/736x/21/df/ab/21dfabb0fcb54ea5fb4142f1f5012351.jpg", description: "Cejas efecto pelo a pelo." },
        { title: "Corte y peinado", category: "Peluquería", duration: "60m", price: 25000, imageUrl: "https://i.pinimg.com/736x/db/22/e1/db22e19a6b18cce60759f2af4b5b78f4.jpg", description: "Renueva tu estilo." },
        { title: "Balayage", category: "Peluquería", duration: "180m", price: 95000, imageUrl: "https://i.pinimg.com/736x/e4/41/70/e44170c0c160e1af5a7bcf1ce5cf6b8f.jpg", description: "Iluminación natural para tu cabello." },
        { title: "Alisado permanente", category: "Peluquería", duration: "150m", price: 65000, imageUrl: "https://i.pinimg.com/736x/11/a6/df/11a6dfff0f6fdfaf204a9eebfe0691ef.jpg", description: "Cabello liso y brillante." },
        { title: "Depilación Láser Cuerpo Completo", category: "Depilación Láser", duration: "60m", price: 45000, imageUrl: "https://i.pinimg.com/736x/60/76/99/607699905d4b4a622a6111f17e3f8045.jpg", description: "" },
        { title: "Depilación Láser Axilas + Cavado", category: "Depilación Láser", duration: "30m", price: 25000, imageUrl: "https://i.pinimg.com/736x/82/cf/84/82cf84a3c1f0b0ea3d0b28ec968f237f.jpg", description: "" },
        { title: "Depilación Cera Pierna Entera", category: "Depilación con cera", duration: "45m", price: 18000, imageUrl: "https://i.pinimg.com/736x/35/66/8b/35668b556b4f74d0e74f1fb906f3b069.jpg", description: "" },
        { title: "Depilación Cera Axilas", category: "Depilación con cera", duration: "15m", price: 8000, imageUrl: "https://i.pinimg.com/736x/b2/d1/8a/b2d18a0ffbb8df0d00fbe9e2894562ad.jpg", description: "" },
        { title: "Bronceado Sol Pleno Cuerpo Completo", category: "Sol pleno", duration: "30m", price: 20000, imageUrl: "https://i.pinimg.com/736x/09/bd/62/09bd625d9b54ce08fcd7e0a811c7fb3b.jpg", description: "" },
        { title: "Reiki", category: "Terapias Holisticas", duration: "60m", price: 25000, imageUrl: "https://i.pinimg.com/736x/f6/df/6b/f6df6bd38a7c2967dfa8ba8d98dcf623.jpg", description: "Armonización energética." },
        { title: "Sesión Podología Completa", category: "Podología", duration: "60m", price: 22000, imageUrl: "https://i.pinimg.com/736x/ce/b1/d5/ceb1d5c21ef82a7a402325c1b694b8eb.jpg", description: "Cuidado integral del pie." }
      ];
      for (const service of initialServicesCopy) {
        const newRef = push(servicesRef);
        await set(newRef, { ...service, id: newRef.key });
      }
      console.log("✅ Servicios migrados.");
    }

    const profsRef = ref(db, 'professionals');
    const profsSnap = await get(profsRef);
    if (!profsSnap.exists() || Object.keys(profsSnap.val()).length <= 12) { // Force rewrite if not complete
      console.log("➡️ 3. Creando profesionales...");
      const profsData = [
        { name: "Lorena", categoriesAssigned: ["Uñas", "Sol pleno"], schedule: { start: "10:00", end: "20:00", days: ["Lunes","Martes","Miércoles","Jueves","Viernes","Sábado"] } },
        { name: "Virginia", categoriesAssigned: ["Masajes", "Terapias Holisticas"], schedule: { start: "10:00", end: "20:00", days: ["Lunes"] } },
        { name: "Amaranta", categoriesAssigned: ["Masajes"], schedule: { start: "10:00", end: "20:00", days: ["Jueves"] } },
        { name: "Mariel", categoriesAssigned: ["Peluquería"], schedule: { start: "10:00", end: "20:00", days: ["Miércoles", "Sábado"] } },
        { name: "Sofía", categoriesAssigned: ["Depilación Láser"], schedule: { start: "10:00", end: "20:00", days: ["Lunes","Martes","Miércoles","Jueves","Viernes","Sábado"] } },
        { name: "Daniela", categoriesAssigned: ["Depilación con cera", "Uñas"], schedule: { start: "10:00", end: "20:00", days: ["Lunes","Martes","Miércoles","Jueves","Viernes","Sábado"] } },
        { name: "Maritza", categoriesAssigned: ["Cosmetología"], schedule: { start: "10:00", end: "20:00", days: ["Lunes","Martes","Miércoles","Jueves","Viernes","Sábado"] } },
        { name: "Abril", categoriesAssigned: ["Cejas y Pestañas"], schedule: { start: "10:00", end: "20:00", days: ["Lunes","Martes","Miércoles","Jueves","Viernes","Sábado"] } },
        { name: "Olga", categoriesAssigned: ["Podología", "Depilación con cera", "Masajes", "Reflexologia"], schedule: { start: "10:00", end: "20:00", days: ["Lunes","Martes","Miércoles","Jueves","Viernes","Sábado"] }, saturdayOnly: ["Depilación con cera", "Masajes", "Podología", "Reflexologia"] },
        { name: "Zoe", categoriesAssigned: ["Uñas"], schedule: { start: "10:00", end: "20:00", days: ["Miércoles","Viernes","Sábado"] } }
      ];
      for (const prof of profsData) {
        let exists = false;
        if(profsSnap.exists()) {
           for(const [k, v] of Object.entries(profsSnap.val())) {
             if(v.name === prof.name) {
               await update(ref(db, `professionals/${k}`), { categoriesAssigned: prof.categoriesAssigned, schedule: prof.schedule });
               exists = true; break;
             }
           }
        }
        if(!exists) {
          const newRef = push(profsRef);
          await set(newRef, { id: newRef.key, name: prof.name, photoURL: '', categoriesAssigned: prof.categoriesAssigned, schedule: prof.schedule, exclusions: [] });
        }
      }
      console.log("✅ Profesionales creados/actualizados.");
    }

    console.log("➡️ 4. Buscando a Priscila Brandan...");
    const usersSnap = await get(ref(db, 'users'));
    if (usersSnap.exists()) {
      const users = usersSnap.val();
      for (const [uid, uData] of Object.entries(users)) {
        const fullName = ((uData.name || '') + ' ' + (uData.lastName || '')).toLowerCase();
        if (fullName.includes("priscil") && fullName.includes("brandan")) {
          await update(ref(db, `users/${uid}`), { role: 'admin' });
          console.log(`✅ Usuario ${uData.name} ascendido a ADMIN.`);
          break;
        }
      }
    }

    console.log("➡️ 5. Limpiando turnos antiguos...");
    const apptsSnap = await get(ref(db, 'appointments'));
    if (apptsSnap.exists()) {
      const appts = apptsSnap.val();
      let updatedCount = 0;
      for (const [appId, a] of Object.entries(appts)) {
        if (!a.category) {
           const srv = (a.service || '').toLowerCase();
           let assignedCategory = 'General';
           if (srv.includes('capping') || srv.includes('semi') || srv.includes('esculpid') || srv.includes('uña')) assignedCategory = 'Uñas';
           else if (srv.includes('masaje') || srv.includes('reduc') || srv.includes('drenaje')) assignedCategory = 'Masajes';
           else if (srv.includes('corte') || srv.includes('lavado') || srv.includes('color') || srv.includes('balayage') || srv.includes('alisado')) assignedCategory = 'Peluquería';
           else if (srv.includes('sol pleno') || srv.includes('bronceado')) assignedCategory = 'Sol pleno';
           else if (srv.includes('ceja') || srv.includes('pestaña') || srv.includes('lifting') || srv.includes('microblading')) assignedCategory = 'Cejas y Pestañas';
           else if (srv.includes('facial') || srv.includes('limpieza') || srv.includes('acné') || srv.includes('peeling')) assignedCategory = 'Cosmetología';
           else if (srv.includes('láser') || srv.includes('laser')) assignedCategory = 'Depilación Láser';
           else if (srv.includes('cera')) assignedCategory = 'Depilación con cera';
           else if (srv.includes('podolog')) assignedCategory = 'Podología';
           else if (srv.includes('reiki')) assignedCategory = 'Terapias Holisticas';

           await update(ref(db, `appointments/${appId}`), { category: assignedCategory });
           updatedCount++;
        }
      }
      console.log(`✅ Limpieza completada. ${updatedCount} turnos actualizados.`);
    }

    console.log("🎉 MIGRACIÓN ESTRUCTURAL FINALIZADA CON ÉXITO.");
  } catch (error) {
    console.error("❌ Error en la migración:", error);
  }
}

// Exponer globalmente para ejecutarla de forma segura desde la consola del navegador autenticado
window.runAdminMigration = runAdminMigration;
