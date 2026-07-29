import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import { 
  getFirestore, 
  doc, 
  getDocFromServer, 
  collection, 
  getDocs, 
  addDoc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  onSnapshot,
  orderBy,
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// Initialize Firestore and Auth
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId); /* CRITICAL: The app will break without this line */
export const auth = getAuth(app);

// Authentication Provider
export const googleProvider = new GoogleAuthProvider();

// Operation Types for secure error handling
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
  try {
    const subscriberId = email.replace(/[^a-zA-Z0-9_]/g, '_');
    const docRef = doc(db, path, subscriberId);
    await setDoc(docRef, {
      email,
      subscribedAt: serverTimestamp()
    });
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${path}/${email}`);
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
  try {
    const taskId = 'task_' + Math.random().toString(36).substring(2, 11);
    const docRef = doc(db, path, taskId);
    await setDoc(docRef, {
      title,
      description,
      status: 'pending',
      difficulty,
      creatorId: auth.currentUser.uid,
      createdAt: serverTimestamp()
    });
    return taskId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// Update Swarm Task
export async function updateSwarmTaskFields(taskId: string, fields: Partial<Pick<SwarmTask, 'status' | 'difficulty' | 'description' | 'title'>>) {
  const path = `swarm_tasks/${taskId}`;
  try {
    const docRef = doc(db, 'swarm_tasks', taskId);
    await updateDoc(docRef, fields);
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
  try {
    const nodeId = 'node_' + Math.random().toString(36).substring(2, 11);
    const docRef = doc(db, path, nodeId);
    await setDoc(docRef, {
      name,
      status,
      load,
      ownerId: auth.currentUser.uid,
      createdAt: serverTimestamp()
    });
    return nodeId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// Update Network Node
export async function updateNetworkNodeFields(nodeId: string, fields: Partial<Pick<NetworkNode, 'status' | 'load' | 'name'>>) {
  const path = `network_nodes/${nodeId}`;
  try {
    const docRef = doc(db, 'network_nodes', nodeId);
    await updateDoc(docRef, fields);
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
  const path = 'subscribers'; // Storing in subscribers or demo_requests
  try {
    const requestId = 'demo_' + Math.random().toString(36).substring(2, 11);
    const docRef = doc(db, path, requestId);
    await setDoc(docRef, {
      ...demoData,
      type: 'demo_request',
      createdAt: serverTimestamp()
    });
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

