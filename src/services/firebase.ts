import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDocFromServer,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// Initialize Firestore and Auth
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

// Authentication Provider
export const googleProvider = new GoogleAuthProvider();

// Operation Types for structured error handling
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

// Structured error handler as mandated by the Firebase skill
export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid || null,
      email: auth.currentUser?.email || null,
      emailVerified: auth.currentUser?.emailVerified || null,
      isAnonymous: auth.currentUser?.isAnonymous || null,
      tenantId: auth.currentUser?.tenantId || null,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error Detail: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Connection tester on initial boot
export async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    console.log("Firebase Connection tested successfully.");
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration. Client is offline.");
    } else {
      console.warn("Connection test completed (expected permission denied is normal for root 'test' document).");
    }
  }
}

// --- High Level API Helpers ---

// Google Login
export async function loginWithGoogle() {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    console.error("Google login failed", error);
    throw error;
  }
}

// Logout
export async function logout() {
  try {
    await signOut(auth);
  } catch (error) {
    console.error("Logout failed", error);
    throw error;
  }
}

// Newsletter subscription
export async function subscribeToNewsletter(email: string) {
  const path = 'subscribers';
  const cleanEmail = email.trim().slice(0, 128);
  const subscriberId = cleanEmail.replace(/[^a-zA-Z0-9_]/g, '_').slice(0, 128) || ('sub_' + Date.now());
  try {
    const docRef = doc(db, path, subscriberId);
    await setDoc(docRef, {
      email: cleanEmail,
      subscribedAt: serverTimestamp()
    });
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${path}/${subscriberId}`);
  }
}

// Interfaces matching firebase-blueprint.json
export interface SwarmTask {
  id?: string;
  title: string;
  description: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  difficulty: 'low' | 'medium' | 'high';
  creatorId: string;
  createdAt: any;
}

export interface NetworkNode {
  id?: string;
  name: string;
  status: 'online' | 'offline' | 'syncing';
  load: number;
  ownerId: string;
  createdAt: any;
}

// Create Swarm Task
export async function createSwarmTask(title: string, description: string, difficulty: 'low' | 'medium' | 'high') {
  const path = 'swarm_tasks';
  if (!auth.currentUser) throw new Error("Authentication required");
  const cleanTitle = title.trim().slice(0, 100);
  const cleanDescription = description.trim().slice(0, 500);
  if (!cleanTitle || !cleanDescription) throw new Error("Title and description are required");

  const taskId = 'task_' + Math.random().toString(36).substring(2, 11);
  try {
    const docRef = doc(db, path, taskId);
    await setDoc(docRef, {
      title: cleanTitle,
      description: cleanDescription,
      status: 'pending',
      difficulty,
      creatorId: auth.currentUser.uid,
      createdAt: serverTimestamp()
    });
    return taskId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${path}/${taskId}`);
  }
}

// Update Swarm Task
export async function updateSwarmTaskFields(taskId: string, fields: Partial<Pick<SwarmTask, 'status' | 'difficulty' | 'description' | 'title'>>) {
  const path = `swarm_tasks/${taskId}`;
  const sanitizedFields: Partial<Pick<SwarmTask, 'status' | 'difficulty' | 'description' | 'title'>> = { ...fields };
  if (typeof sanitizedFields.title === 'string') {
    sanitizedFields.title = sanitizedFields.title.trim().slice(0, 100);
  }
  if (typeof sanitizedFields.description === 'string') {
    sanitizedFields.description = sanitizedFields.description.trim().slice(0, 500);
  }
  try {
    const docRef = doc(db, 'swarm_tasks', taskId);
    await updateDoc(docRef, sanitizedFields);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// Delete Swarm Task
export async function deleteSwarmTask(taskId: string) {
  const path = `swarm_tasks/${taskId}`;
  try {
    const docRef = doc(db, 'swarm_tasks', taskId);
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Create Network Node
export async function createNetworkNode(name: string, status: 'online' | 'offline' | 'syncing', load: number) {
  const path = 'network_nodes';
  if (!auth.currentUser) throw new Error("Authentication required");
  const cleanName = name.trim().slice(0, 100);
  const clampedLoad = Math.max(0, Math.min(100, Number(load) || 0));
  if (!cleanName) throw new Error("Node name is required");

  const nodeId = 'node_' + Math.random().toString(36).substring(2, 11);
  try {
    const docRef = doc(db, path, nodeId);
    await setDoc(docRef, {
      name: cleanName,
      status,
      load: clampedLoad,
      ownerId: auth.currentUser.uid,
      createdAt: serverTimestamp()
    });
    return nodeId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${path}/${nodeId}`);
  }
}

// Update Network Node
export async function updateNetworkNodeFields(nodeId: string, fields: Partial<Pick<NetworkNode, 'status' | 'load' | 'name'>>) {
  const path = `network_nodes/${nodeId}`;
  const sanitizedFields: Partial<Pick<NetworkNode, 'status' | 'load' | 'name'>> = { ...fields };
  if (typeof sanitizedFields.name === 'string') {
    sanitizedFields.name = sanitizedFields.name.trim().slice(0, 100);
  }
  if (typeof sanitizedFields.load === 'number') {
    sanitizedFields.load = Math.max(0, Math.min(100, sanitizedFields.load));
  }
  try {
    const docRef = doc(db, 'network_nodes', nodeId);
    await updateDoc(docRef, sanitizedFields);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// Delete Network Node
export async function deleteNetworkNode(nodeId: string) {
  const path = `network_nodes/${nodeId}`;
  try {
    const docRef = doc(db, 'network_nodes', nodeId);
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Demo Request Interface
export interface DemoRequest {
  fullName: string;
  email: string;
  company: string;
  phone?: string;
  message: string;
  interests: string[];
}

// Submit Demo Request
export async function submitDemoRequest(demoData: DemoRequest) {
  const path = 'demo_requests';
  const requestId = 'demo_' + Math.random().toString(36).substring(2, 11);
  try {
    const docRef = doc(db, path, requestId);
    const payload: Record<string, any> = {
      fullName: demoData.fullName.trim().slice(0, 100),
      email: demoData.email.trim().slice(0, 128),
      company: demoData.company.trim().slice(0, 100),
      interests: (demoData.interests || []).slice(0, 10).map(item => String(item).slice(0, 100)),
      createdAt: serverTimestamp()
    };
    if (demoData.phone && demoData.phone.trim()) {
      payload.phone = demoData.phone.trim().slice(0, 40);
    }
    if (demoData.message && demoData.message.trim()) {
      payload.message = demoData.message.trim().slice(0, 1000);
    }
    await setDoc(docRef, payload);
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${path}/${requestId}`);
  }
}
