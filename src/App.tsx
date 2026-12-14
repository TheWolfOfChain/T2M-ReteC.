import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import devopsCenterImg from './assets/images/ta2ma_devops_center_1785122972337.jpg';
import engineersLabImg from './assets/images/ta2ma_engineers_lab_1785122988288.jpg';
import serverFacilityImg from './assets/images/ta2ma_server_facility_1785123001506.jpg';
import workspaceMilanImg from './assets/images/ta2ma_workspace_milan_1785123019203.jpg';
import { useIntersectionObserver } from './hooks/useIntersectionObserver';
import { 
  Terminal, 
  Brain, 
  Globe, 
  Cpu, 
  ArrowRight, 
  Github, 
  CheckCircle2,
  Sparkles,
  Shield,
  Layers,
  Network,
  LogIn,
  LogOut,
  Activity,
  Plus,
  Trash2,
  Sliders,
  User,
  Loader,
  AlertCircle,
  Wallet,
  Key,
  Lock,
  FileText,
  ShieldCheck,
  Check,
  Mail,
  Phone,
  MapPin,
  Building,
  X,
  ChevronRight,
  Send,
  Database,
  Workflow,
  Boxes,
  Zap,
  BarChart3,
  ExternalLink
} from 'lucide-react';
import { 
  auth, 
  db, 
  testConnection, 
  loginWithGoogle, 
  logout, 
  subscribeToNewsletter,
  createSwarmTask,
  updateSwarmTaskFields,
  deleteSwarmTask,
  createNetworkNode,
  updateNetworkNodeFields,
  deleteNetworkNode,
  submitDemoRequest,
  handleFirestoreError,
  OperationType
} from './services/firebase';
import { collection, query, where, limit, onSnapshot } from 'firebase/firestore';

function App() {
  // --- Firebase Integration State ---
  const [user, setUser] = React.useState<any>(null);
  const [authLoading, setAuthLoading] = React.useState(true);

  // Swarm Tasks & Network Nodes real-time lists
  const [tasks, setTasks] = React.useState<any[]>([]);
  const [nodes, setNodes] = React.useState<any[]>([]);

  // Task form state
  const [newTaskTitle, setNewTaskTitle] = React.useState('');
  const [newTaskDesc, setNewTaskDesc] = React.useState('');
  const [newTaskDifficulty, setNewTaskDifficulty] = React.useState<'low' | 'medium' | 'high'>('medium');
  const [isCreatingTask, setIsCreatingTask] = React.useState(false);
  const [taskError, setTaskError] = React.useState('');

  // Node form state
  const [newNodeName, setNewNodeName] = React.useState('');
  const [newNodeLoad, setNewNodeLoad] = React.useState(25);
  const [newNodeStatus, setNewNodeStatus] = React.useState<'online' | 'offline' | 'syncing'>('online');
  const [isCreatingNode, setIsCreatingNode] = React.useState(false);
  const [nodeError, setNodeError] = React.useState('');

  // Newsletter state
  const [subscriberEmail, setSubscriberEmail] = React.useState('');
  const [isSubscribing, setIsSubscribing] = React.useState(false);
  const [isSubscribed, setIsSubscribed] = React.useState(false);
  const [subscribeError, setSubscribeError] = React.useState('');

  // Web3 Wallet state
  const [isWalletModalOpen, setIsWalletModalOpen] = React.useState(false);
  const [walletConnected, setWalletConnected] = React.useState(false);
  const [walletAddress, setWalletAddress] = React.useState<string | null>(null);
  const [ensName, setEnsName] = React.useState<string | null>(null);
  const [isConnectingWallet, setIsConnectingWallet] = React.useState(false);
  const [selectedWallet, setSelectedWallet] = React.useState<string | null>(null);
  const [walletNetwork, setWalletNetwork] = React.useState('Ethereum Mainnet (EVM)');

  // Demo Request form state
  const [demoFullName, setDemoFullName] = React.useState('');
  const [demoEmail, setDemoEmail] = React.useState('');
  const [demoCompany, setDemoCompany] = React.useState('');
  const [demoPhone, setDemoPhone] = React.useState('');
  const [demoMessage, setDemoMessage] = React.useState('');
  const [demoInterests, setDemoInterests] = React.useState<string[]>([
    'Sviluppo Low-Code',
    'Integrazione Blockchain',
    'Intelligenza Artificiale',
    'Identità Verificabile'
  ]);
  const [isSubmittingDemo, setIsSubmittingDemo] = React.useState(false);
  const [isDemoSubmitted, setIsDemoSubmitted] = React.useState(false);
  const [demoError, setDemoError] = React.useState('');

  // Active layer tab in Dev.Chain.Model diagram
  const [activeLayer, setActiveLayer] = React.useState<'application' | 'service' | 'core' | 'infrastructure'>('application');

  // Connection validation and Auth tracking
  React.useEffect(() => {
    testConnection();

    const unsubscribeAuth = auth.onAuthStateChanged((firebaseUser) => {
      setUser(firebaseUser);
      setAuthLoading(false);
    });

    return () => unsubscribeAuth();
  }, []);

  // Real-time synchronization of lists
  React.useEffect(() => {
    if (authLoading || !user) {
      setTasks([]);
      setNodes([]);
      return;
    }

    const tasksQuery = query(
      collection(db, 'swarm_tasks'),
      where('creatorId', '==', user.uid),
      limit(50)
    );

    const unsubscribeTasks = onSnapshot(
      tasksQuery,
      (snapshot) => {
        const loadedTasks = snapshot.docs.map(doc => {
          const data = doc.data();
          return {
            id: doc.id,
            ...data,
            createdAtDate: data.createdAt ? (data.createdAt.toDate ? data.createdAt.toDate() : new Date(data.createdAt)) : new Date()
          };
        });
        loadedTasks.sort((a, b) => b.createdAtDate.getTime() - a.createdAtDate.getTime());
        setTasks(loadedTasks);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'swarm_tasks');
      }
    );

    const nodesQuery = query(
      collection(db, 'network_nodes'),
      where('ownerId', '==', user.uid),
      limit(50)
    );

    const unsubscribeNodes = onSnapshot(
      nodesQuery,
      (snapshot) => {
        const loadedNodes = snapshot.docs.map(doc => {
          const data = doc.data();
          return {
            id: doc.id,
            ...data,
            createdAtDate: data.createdAt ? (data.createdAt.toDate ? data.createdAt.toDate() : new Date(data.createdAt)) : new Date()
          };
        });
        loadedNodes.sort((a, b) => b.createdAtDate.getTime() - a.createdAtDate.getTime());
        setNodes(loadedNodes);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'network_nodes');
      }
    );

    return () => {
      unsubscribeTasks();
      unsubscribeNodes();
    };
  }, [authLoading, user]);

  // Auth Action handlers
  const handleLogin = async () => {
    try {
      await loginWithGoogle();
    } catch (e) {
      console.error("Login trigger failed", e);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (e) {
      console.error("Logout trigger failed", e);
    }
  };

  // Web3 Wallet Actions
  const handleConnectWalletProvider = (providerName: string) => {
    setSelectedWallet(providerName);
    setIsConnectingWallet(true);
    setTimeout(() => {
      const mockAddr = '0x71C88e' + Math.random().toString(16).substring(2, 8) + '...' + Math.random().toString(16).substring(2, 6);
      setWalletAddress(mockAddr);
      setEnsName('agent-1.ta2ma.eth');
      setWalletConnected(true);
      setIsConnectingWallet(false);
      setIsWalletModalOpen(false);
    }, 1000);
  };

  const handleDisconnectWallet = () => {
    setWalletConnected(false);
    setWalletAddress(null);
    setEnsName(null);
    setSelectedWallet(null);
  };

  // Swarm Task Actions
  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim() || !newTaskDesc.trim()) return;
    setIsCreatingTask(true);
    setTaskError('');
    try {
      await createSwarmTask(newTaskTitle.trim(), newTaskDesc.trim(), newTaskDifficulty);
      setNewTaskTitle('');
      setNewTaskDesc('');
    } catch (err: any) {
      setTaskError(err.message || "Failed to create task");
    } finally {
      setIsCreatingTask(false);
    }
  };

  const handleCycleTaskStatus = async (taskId: string, currentStatus: string) => {
    let nextStatus: 'pending' | 'processing' | 'completed' | 'failed' = 'processing';
    if (currentStatus === 'pending') nextStatus = 'processing';
    else if (currentStatus === 'processing') nextStatus = Math.random() > 0.15 ? 'completed' : 'failed';
    else return;
    
    try {
      await updateSwarmTaskFields(taskId, { status: nextStatus });
    } catch (err: any) {
      console.error("Failed to update status", err);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    try {
      await deleteSwarmTask(taskId);
    } catch (err: any) {
      console.error("Failed to delete task", err);
    }
  };

  // Network Node Actions
  const handleAddNode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNodeName.trim()) return;
    setIsCreatingNode(true);
    setNodeError('');
    try {
      await createNetworkNode(newNodeName.trim(), newNodeStatus, newNodeLoad);
      setNewNodeName('');
    } catch (err: any) {
      setNodeError(err.message || "Failed to create node");
    } finally {
      setIsCreatingNode(false);
    }
  };

  const handleUpdateNodeLoad = async (nodeId: string, currentLoad: number) => {
    const change = Math.floor(Math.random() * 21) - 10;
    const nextLoad = Math.max(0, Math.min(100, currentLoad + change));
    try {
      await updateNetworkNodeFields(nodeId, { load: nextLoad });
    } catch (err) {
      console.error("Failed to update load", err);
    }
  };

  const handleCycleNodeStatus = async (nodeId: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'online' ? 'syncing' : currentStatus === 'syncing' ? 'offline' : 'online';
    try {
      await updateNetworkNodeFields(nodeId, { status: nextStatus });
    } catch (err) {
      console.error("Failed to update status", err);
    }
  };

  const handleDeleteNode = async (nodeId: string) => {
    try {
      await deleteNetworkNode(nodeId);
    } catch (err) {
      console.error("Failed to delete node", err);
    }
  };

  // Newsletter Submit
  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subscriberEmail.trim() || !subscriberEmail.includes('@')) {
      setSubscribeError("Inserisci un indirizzo email valido.");
      return;
    }
    setIsSubscribing(true);
    setSubscribeError('');
    try {
      await subscribeToNewsletter(subscriberEmail.trim());
      setIsSubscribed(true);
    } catch (err: any) {
      setSubscribeError(err.message || "Failed to subscribe");
    } finally {
      setIsSubscribing(false);
    }
  };

  // Demo Form Submit
  const handleDemoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!demoFullName.trim() || !demoEmail.trim() || !demoCompany.trim()) {
      setDemoError("Inserisci nome, email e azienda.");
      return;
    }
    setIsSubmittingDemo(true);
    setDemoError('');
    try {
      await submitDemoRequest({
        fullName: demoFullName.trim(),
        email: demoEmail.trim(),
        company: demoCompany.trim(),
        phone: demoPhone.trim(),
        message: demoMessage.trim(),
        interests: demoInterests
      });
      setIsDemoSubmitted(true);
    } catch (err: any) {
      setDemoError(err.message || "Impossibile inviare la richiesta demo.");
    } finally {
      setIsSubmittingDemo(false);
    }
  };

  const toggleInterest = (interest: string) => {
    if (demoInterests.includes(interest)) {
      setDemoInterests(demoInterests.filter(i => i !== interest));
    } else {
      setDemoInterests([...demoInterests, interest]);
    }
  };

  return (
    <div className="min-h-screen bg-[#03040b] text-gray-300 font-sans selection:bg-cyan-500/30 overflow-x-hidden">
      
      {/* Background ambient lighting */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-cyan-500/5 blur-[150px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-blue-600/5 blur-[150px]"></div>
        <div className="absolute top-[40%] right-[-5%] w-[30%] h-[30%] rounded-full bg-purple-600/5 blur-[150px]"></div>
      </div>

      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-[#03040b]/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <a href="#hero" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 shadow-[0_0_20px_rgba(0,240,255,0.3)] flex justify-center items-center font-bold text-white text-xl border border-white/20 group-hover:scale-105 transition-transform">
              T
            </div>
            <div className="flex flex-col">
              <span className="text-white font-display font-bold text-xl tracking-widest uppercase leading-none">TA2MA</span>
              <span className="text-[10px] font-mono text-cyan-400/80 tracking-tighter">DEV.CHAIN.MODEL</span>
            </div>
          </a>

          {/* Navigation Links */}
          <div className="hidden lg:flex items-center gap-6 text-xs font-medium text-gray-400">
            <a href="#hero" className="hover:text-cyan-400 transition-colors tracking-wide uppercase">HOME</a>
            <a href="#features" className="hover:text-cyan-400 transition-colors tracking-wide uppercase">CARATTERISTICHE</a>
            <a href="#dev-chain-model" className="hover:text-cyan-400 transition-colors tracking-wide uppercase">DEV.CHAIN.MODEL</a>
            <a href="#agenti-ai" className="hover:text-cyan-400 transition-colors tracking-wide uppercase">AGENTI AI</a>
            <a href="#dcm-hub" className="hover:text-cyan-400 transition-colors tracking-wide uppercase flex items-center gap-1.5 font-mono text-cyan-400"><Activity size={12}/> DCM HUB</a>
            <a href="#offices" className="hover:text-cyan-400 transition-colors tracking-wide uppercase">TECH LABS</a>
            <a href="#demo" className="hover:text-cyan-400 transition-colors tracking-wide uppercase">DEMO</a>
            
            <div className="w-px h-4 bg-white/10"></div>
            
            {/* Web3 Wallet Trigger */}
            {walletConnected ? (
              <div className="flex items-center gap-2 bg-cyan-950/40 border border-cyan-500/30 rounded-full px-3 py-1.5 font-mono text-xs text-cyan-400">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>{ensName || walletAddress}</span>
                <button 
                  onClick={handleDisconnectWallet} 
                  className="ml-1 text-gray-400 hover:text-white p-0.5 rounded-full"
                  title="Disconnetti Wallet"
                >
                  <X size={12} />
                </button>
              </div>
            ) : (
              <button 
                onClick={() => setIsWalletModalOpen(true)}
                className="px-4 py-1.5 rounded-full bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-400/30 text-cyan-400 hover:bg-cyan-500/20 transition-all font-mono text-xs flex items-center gap-1.5 shadow-[0_0_15px_rgba(0,240,255,0.1)] cursor-pointer"
              >
                <Wallet size={13} /> CONNETTI WALLET
              </button>
            )}

            {/* Google Authentication Navigation Trigger */}
            {authLoading ? (
              <div className="w-5 h-5 rounded-full border border-t-transparent border-cyan-400 animate-spin"></div>
            ) : user ? (
              <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-full pl-3 pr-2 py-1 select-none">
                <span className="text-xs text-white max-w-[100px] truncate font-mono">{user.displayName || user.email}</span>
                <button 
                  onClick={handleLogout}
                  className="p-1 text-gray-400 hover:text-white transition-colors hover:bg-white/10 rounded-full"
                  title="Sign Out"
                >
                  <LogOut size={13} />
                </button>
              </div>
            ) : (
              <button 
                onClick={handleLogin}
                className="px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-gray-300 hover:text-white hover:bg-white/10 transition-all font-mono text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <LogIn size={13} /> LOGIN
              </button>
            )}

            <a href="https://github.com/TheWolfOfChain/TA2MA" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors p-1" title="GitHub Repository">
              <Github size={18} />
            </a>
          </div>
        </div>
      </nav>

      <main className="pt-36 pb-20 relative z-10">
        
        {/* HERO SECTION */}
        <section id="hero" className="max-w-5xl mx-auto px-6 text-center mb-36 relative">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full bg-cyan-950/40 text-cyan-400 text-xs font-mono mb-8 border border-cyan-500/30 backdrop-blur-md shadow-[0_0_20px_rgba(0,240,255,0.15)] uppercase tracking-wider">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
              </span>
              <span>TA2MA DEV.CHAIN.MODEL // VERIFIABLE AI PROTOCOL</span>
            </div>
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1, ease: "easeOut" }}
            className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-display font-bold text-white tracking-tight mb-8 leading-[1.08]"
          >
            Intelligenza Artificiale <br className="hidden sm:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-400">
              con Identità Verificabile
            </span> <br />
            su Blockchain
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
            className="text-lg md:text-xl text-cyan-300/80 font-mono mb-6 max-w-3xl mx-auto uppercase tracking-wide"
          >
            Rivoluziona il tuo approccio all'AI con TA2MA Dev.Chain.Model
          </motion.p>

          <motion.p 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.25, ease: "easeOut" }}
            className="text-base sm:text-lg text-gray-400 mb-12 max-w-3xl mx-auto leading-relaxed font-light"
          >
            TA2MA implementa un'architettura distribuita che integra agenti AI con identità verificabile tramite Ethereum Name Service (ENS), garantendo trasparenza, tracciabilità e sicurezza in ogni interazione. La nostra piattaforma blockchain-based consente un controllo senza precedenti sulle operazioni degli agenti AI, creando un ecosistema di intelligenza artificiale affidabile e verificabile.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <button 
              onClick={() => document.getElementById('dev-chain-model')?.scrollIntoView({ behavior: 'smooth' })} 
              className="w-full sm:w-auto px-8 py-4 bg-white text-black font-bold rounded-xl text-sm hover:bg-gray-200 transition-all flex items-center justify-center gap-2.5 shadow-[0_0_25px_rgba(255,255,255,0.15)] cursor-pointer"
            >
              <Sparkles size={18} className="text-blue-600" /> SCOPRI LA TECNOLOGIA
            </button>
            <button 
              onClick={() => setIsWalletModalOpen(true)} 
              className="w-full sm:w-auto px-8 py-4 bg-[#0a0f1a] text-white font-bold rounded-xl text-sm hover:bg-[#121a2f] transition-all border border-blue-500/20 flex items-center justify-center gap-2.5 shadow-[0_0_15px_rgba(0,60,255,0.1)] hover:border-cyan-500/40 cursor-pointer"
            >
              <Wallet size={18} className="text-cyan-400" /> CONNETTI WALLET
            </button>
          </motion.div>
        </section>

        {/* TA2MA ENGINEERS & DEVOPS SLIDER (NASTRO SCORREVOLE) */}
        <section id="offices" className="w-full mb-36 py-12 border-y border-white/5 bg-[#020308]/60 relative overflow-hidden">
          <div className="max-w-7xl mx-auto px-6 mb-8 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-950/40 text-cyan-400 text-xs font-mono mb-3 border border-cyan-500/20 uppercase tracking-widest">
              <Cpu size={14} /> TA2MA ADVANCED TECH LABS & DEVOPS HQ
            </div>
            <h2 className="text-3xl md:text-5xl font-display font-bold text-white tracking-tight mb-3">
              Ingegneri & DevOps TA2MA
            </h2>
            <p className="text-gray-400 text-sm md:text-base max-w-2xl mx-auto font-light">
              Un’occhiata esclusiva ai nostri centri operativi e laboratori ad altissima tecnologia dove ingegneri AI e specialisti DevOps guidano l'infrastruttura TA2MA.
            </p>
          </div>

          {/* Marquee Container */}
          <div className="relative w-full overflow-hidden py-4 select-none">
            {/* Gradient edge overlays */}
            <div className="absolute left-0 top-0 bottom-0 w-20 bg-gradient-to-r from-[#03040b] to-transparent z-10 pointer-events-none"></div>
            <div className="absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-l from-[#03040b] to-transparent z-10 pointer-events-none"></div>

            <div className="animate-marquee gap-6 px-4">
              {[
                {
                  img: devopsCenterImg,
                  title: "DevOps Operations Command Center",
                  tag: "SISTEMI & QUANTUM EDGE",
                  location: "Milano, Italy",
                  desc: "Monitoraggio in tempo reale dei nodi SwarmOS, orchestrazione microservizi ed attestazioni on-chain."
                },
                {
                  img: engineersLabImg,
                  title: "AI Research & Development Lab",
                  tag: "R&D ALGORITMI AI",
                  location: "Delaware, USA",
                  desc: "Team di ingegneri dedicato allo sviluppo di modelli linguistici verificabili e contratti intelligenti."
                },
                {
                  img: serverFacilityImg,
                  title: "High-Density Data Infrastructure",
                  tag: "DATACENTER HARDWARE",
                  location: "Milano, Italy",
                  desc: "Infrastruttura server ad elevate prestazioni con enclave crittografici Intel SGX per calcoli riservati."
                },
                {
                  img: workspaceMilanImg,
                  title: "Decentralized Architecture Hub",
                  tag: "DEVOPS & BLOCKCHAIN",
                  location: "Milano, Italy",
                  desc: "Ingegneria di rete, integrazione ENS, protocolli W3C DID ed architetture decentralizzate evolute."
                },
                // Duplicated set for seamless infinite loop
                {
                  img: devopsCenterImg,
                  title: "DevOps Operations Command Center",
                  tag: "SISTEMI & QUANTUM EDGE",
                  location: "Milano, Italy",
                  desc: "Monitoraggio in tempo reale dei nodi SwarmOS, orchestrazione microservizi ed attestazioni on-chain."
                },
                {
                  img: engineersLabImg,
                  title: "AI Research & Development Lab",
                  tag: "R&D ALGORITMI AI",
                  location: "Delaware, USA",
                  desc: "Team di ingegneri dedicato allo sviluppo di modelli linguistici verificabili e contratti intelligenti."
                },
                {
                  img: serverFacilityImg,
                  title: "High-Density Data Infrastructure",
                  tag: "DATACENTER HARDWARE",
                  location: "Milano, Italy",
                  desc: "Infrastruttura server ad elevate prestazioni con enclave crittografici Intel SGX per calcoli riservati."
                },
                {
                  img: workspaceMilanImg,
                  title: "Decentralized Architecture Hub",
                  tag: "DEVOPS & BLOCKCHAIN",
                  location: "Milano, Italy",
                  desc: "Ingegneria di rete, integrazione ENS, protocolli W3C DID ed architetture decentralizzate evolute."
                },
              ].map((slide, idx) => (
                <div 
                  key={idx} 
                  className="w-[320px] sm:w-[400px] shrink-0 bg-[#060913] border border-white/10 rounded-2xl overflow-hidden group hover:border-cyan-500/40 transition-all shadow-xl hover:shadow-[0_0_25px_rgba(0,240,255,0.15)] flex flex-col justify-between"
                >
                  <div className="relative h-48 sm:h-56 overflow-hidden">
                    <img 
                      src={slide.img} 
                      alt={slide.title} 
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#060913] via-transparent to-black/30"></div>
                    <span className="absolute top-3 left-3 px-3 py-1 bg-black/70 backdrop-blur-md border border-cyan-500/30 text-cyan-400 text-[10px] font-mono rounded-full uppercase tracking-wider">
                      {slide.tag}
                    </span>
                    <span className="absolute bottom-3 right-3 px-2.5 py-0.5 bg-white/10 backdrop-blur-md text-white text-[10px] font-mono rounded-md flex items-center gap-1">
                      <MapPin size={10} className="text-cyan-400" /> {slide.location}
                    </span>
                  </div>
                  <div className="p-5 space-y-2">
                    <h3 className="font-display font-bold text-white text-base sm:text-lg group-hover:text-cyan-400 transition-colors">
                      {slide.title}
                    </h3>
                    <p className="text-gray-400 text-xs font-light leading-relaxed">
                      {slide.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>


        {/* CARATTERISTICHE AVANZATE SECTION */}
        <section id="features" className="max-w-7xl mx-auto px-6 mb-36 pt-16 border-t border-white/5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="h-px w-12 bg-cyan-500"></div>
                <span className="text-cyan-400 font-mono text-xs tracking-widest uppercase">Protocol Features</span>
              </div>
              <h2 className="text-4xl md:text-5xl font-display font-bold text-white tracking-tight">Caratteristiche Avanzate</h2>
            </div>
            <p className="text-gray-400 max-w-sm md:text-right text-sm font-light">
              Integrazione profonda tra crittografia Web3, intelligenza artificiale quantizzata, analytics verificabili ed esecuzione distribuita.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Card 1: Identità Verificabile */}
            <FeatureCard 
              icon={<ShieldCheck className="text-cyan-400" size={26} />}
              title="Identità Verificabile"
              description="Implementazione di identità blockchain-based per agenti AI tramite Ethereum Name Service (ENS) e altri protocolli Web3, garantendo autenticità e non-repudiation di ogni operazione attraverso crittografia asimmetrica e smart contracts."
              details="Ogni agente registrato acquisisce un dominio ENS (es. agent-1.ta2ma.eth) che funge da radice di fiducia (Root of Trust) immobilizzata su blockchain EVM per attestazioni, permessi e firme crittografiche."
            />

            {/* Card 2: Integrazione Blockchain */}
            <FeatureCard 
              icon={<Network className="text-blue-400" size={26} />}
              title="Integrazione Blockchain"
              description="Architettura distribuita con layer di consenso Proof-of-Authority e smart contracts EVM-compatible per la registrazione immutabile di operazioni critiche, con supporto per cross-chain bridges e Layer 2 scaling solutions."
              details="Gli smart contract Solidity v0.8.x gestiscono la registrazione dei nodi, l'ancoraggio degli hash computazionali e le transazioni cross-chain tramite Layer 2 Optimistic Rollups per zero commissioni ed alta velocità."
            />

            {/* Card 3: Intelligenza Artificiale */}
            <FeatureCard 
              icon={<Brain className="text-purple-400" size={26} />}
              title="Intelligenza Artificiale Avanzata"
              description="Modelli linguistici di ultima generazione con architettura transformer-based, ottimizzati con quantizzazione INT8/INT4 e Retrieval-Augmented Generation (RAG) per garantire precisione contestuale e riduzione delle allucinazioni."
              details="Supporto per motori di inferenza spinti da GPU acceleration, vettorizzazione in-memory e pipeline RAG collegate a vector database ad altissima efficienza per risposte sempre verificate."
            />

            {/* Card 4: Interoperabilità Multi-chain */}
            <FeatureCard 
              icon={<Globe className="text-emerald-400" size={26} />}
              title="Interoperabilità Multi-chain & W3C"
              description="Supporto nativo per ecosistemi blockchain eterogenei tramite adapter standardizzati e protocolli IBC, con implementazione di Decentralized Identifiers (DIDs) conformi a W3C per massima compatibilità cross-platform."
              details="Conformità totale agli standard W3C Verifiable Credentials e DID specs. I dati di identità possono viaggiare in modo interoperabile tra Ethereum, Polygon, Arbitrum e reti enterprise."
            />

            {/* Card 5: Analytics Verificabili */}
            <FeatureCard 
              icon={<BarChart3 className="text-amber-400" size={26} />}
              title="Analytics Verificabili"
              description="Sistema di analytics con Lambda Architecture per processing batch e stream, con hash crittografici delle metriche critiche registrati on-chain per garantire l'integrità e la verificabilità dei dati analitici nel tempo."
              details="Nessuna alterazione retroattiva delle metriche: ogni log telemetrico e risultato analitico genera una prova crittografica salvata su registro distribuito per audit indipendenti."
            />

            {/* Card 6: Automazione Intelligente */}
            <FeatureCard 
              icon={<Zap className="text-cyan-400" size={26} />}
              title="Automazione Intelligente"
              description="Workflow engine event-driven con orchestrazione distribuita e fault tolerance integrata, potenziato da algoritmi di decision-making basati su reinforcement learning e explainable AI per massima trasparenza."
              details="I flussi di automazione coordinano microservizi containerizzati e agenti AI autosufficienti, fornendo spiegazioni formali (Explainable AI - XAI) per ogni decisione autonoma presa."
            />
          </div>
        </section>


        {/* DEV.CHAIN.MODEL SECTION */}
        <section id="dev-chain-model" className="max-w-7xl mx-auto px-6 mb-36 pt-16 border-t border-white/5">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-950/40 text-cyan-400 text-xs font-mono mb-4 border border-cyan-500/20">
              <Boxes size={14} /> TRIPARTITE ARCHITECTURE
            </div>
            <h2 className="text-4xl md:text-6xl font-display font-bold text-white tracking-tight mb-6">
              Dev.Chain.Model
            </h2>
            <p className="text-gray-400 text-lg font-light leading-relaxed">
              Un'architettura tripartita che integra sviluppo low-code, blockchain e intelligenza artificiale avanzata.
            </p>
          </div>

          {/* Tripartite Pillars Grid */}
          <div className="grid lg:grid-cols-3 gap-8 mb-20">
            {/* Pillar DEV */}
            <div className="p-8 rounded-3xl bg-[#070b14] border border-white/10 hover:border-cyan-500/30 transition-all group relative overflow-hidden flex flex-col justify-between">
              <div className="absolute top-0 right-0 p-24 bg-cyan-500/5 blur-3xl rounded-full"></div>
              <div>
                <div className="w-14 h-14 rounded-2xl bg-cyan-950/50 border border-cyan-500/30 flex items-center justify-center mb-6 text-cyan-400">
                  <Terminal size={28} />
                </div>
                <div className="text-xs font-mono text-cyan-400 uppercase tracking-widest mb-2">Pillar 01</div>
                <h3 className="text-2xl font-display font-bold text-white mb-4">DEV</h3>
                <p className="text-gray-400 text-sm leading-relaxed font-light mb-6">
                  Interfaccia visuale a nodi che implementa un paradigma di programmazione dataflow con componenti drag-and-drop, supportando microservizi containerizzati e runtime Node.js con WebAssembly per moduli ad alte prestazioni.
                </p>
              </div>
              <div className="pt-4 border-t border-white/5 flex items-center justify-between text-xs font-mono text-gray-500">
                <span>DATAFLOW PARADIGM</span>
                <span>WASM / NODE.JS</span>
              </div>
            </div>

            {/* Pillar CHAIN */}
            <div className="p-8 rounded-3xl bg-[#070b14] border border-white/10 hover:border-blue-500/30 transition-all group relative overflow-hidden flex flex-col justify-between">
              <div className="absolute top-0 right-0 p-24 bg-blue-500/5 blur-3xl rounded-full"></div>
              <div>
                <div className="w-14 h-14 rounded-2xl bg-blue-950/50 border border-blue-500/30 flex items-center justify-center mb-6 text-blue-400">
                  <Network size={28} />
                </div>
                <div className="text-xs font-mono text-blue-400 uppercase tracking-widest mb-2">Pillar 02</div>
                <h3 className="text-2xl font-display font-bold text-white mb-4">CHAIN</h3>
                <p className="text-gray-400 text-sm leading-relaxed font-light mb-6">
                  Infrastruttura blockchain EVM-compatible con algoritmo di consenso Proof of Authority, smart contracts Solidity v0.8.x e Layer 2 con Optimistic Rollups per garantire scalabilità e interoperabilità cross-chain.
                </p>
              </div>
              <div className="pt-4 border-t border-white/5 flex items-center justify-between text-xs font-mono text-gray-500">
                <span>EVM / POA CONSENSUS</span>
                <span>OPTIMISTIC ROLLUPS</span>
              </div>
            </div>

            {/* Pillar MODEL */}
            <div className="p-8 rounded-3xl bg-[#070b14] border border-white/10 hover:border-purple-500/30 transition-all group relative overflow-hidden flex flex-col justify-between">
              <div className="absolute top-0 right-0 p-24 bg-purple-500/5 blur-3xl rounded-full"></div>
              <div>
                <div className="w-14 h-14 rounded-2xl bg-purple-950/50 border border-purple-500/30 flex items-center justify-center mb-6 text-purple-400">
                  <Brain size={28} />
                </div>
                <div className="text-xs font-mono text-purple-400 uppercase tracking-widest mb-2">Pillar 03</div>
                <h3 className="text-2xl font-display font-bold text-white mb-4">MODEL</h3>
                <p className="text-gray-400 text-sm leading-relaxed font-light mb-6">
                  Integrazione nativa di modelli linguistici transformer-based con supporto per quantizzazione avanzata (INT8, INT4, GPTQ, AWQ) e Retrieval-Augmented Generation (RAG) per garantire precisione contestuale e riduzione delle allucinazioni.
                </p>
              </div>
              <div className="pt-4 border-t border-white/5 flex items-center justify-between text-xs font-mono text-gray-500">
                <span>TRANSFORMER LLMs</span>
                <span>INT4/INT8 & RAG</span>
              </div>
            </div>
          </div>

          {/* Architettura Tecnica Integrata (Layer Stack Diagram) */}
          <div className="p-8 md:p-12 rounded-3xl bg-gradient-to-br from-[#060912] to-[#04060c] border border-white/10 shadow-2xl">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10 pb-6 border-b border-white/10">
              <div>
                <h3 className="text-2xl font-display font-bold text-white">Architettura Tecnica Integrata</h3>
                <p className="text-xs font-mono text-cyan-400 mt-1">SISTEMA DI STRATIFICAZIONE MODULARE TA2MA ARCHITECTURE STACK</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button 
                  onClick={() => setActiveLayer('application')}
                  className={`px-3 py-1.5 rounded-lg font-mono text-xs cursor-pointer transition-all ${activeLayer === 'application' ? 'bg-cyan-500 text-black font-bold' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}
                >
                  Application
                </button>
                <button 
                  onClick={() => setActiveLayer('service')}
                  className={`px-3 py-1.5 rounded-lg font-mono text-xs cursor-pointer transition-all ${activeLayer === 'service' ? 'bg-blue-500 text-white font-bold' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}
                >
                  Service
                </button>
                <button 
                  onClick={() => setActiveLayer('core')}
                  className={`px-3 py-1.5 rounded-lg font-mono text-xs cursor-pointer transition-all ${activeLayer === 'core' ? 'bg-purple-500 text-white font-bold' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}
                >
                  Core
                </button>
                <button 
                  onClick={() => setActiveLayer('infrastructure')}
                  className={`px-3 py-1.5 rounded-lg font-mono text-xs cursor-pointer transition-all ${activeLayer === 'infrastructure' ? 'bg-emerald-500 text-black font-bold' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}
                >
                  Infrastructure
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {/* Layer 1: Application Layer */}
              <div 
                onClick={() => setActiveLayer('application')}
                className={`p-6 rounded-2xl border transition-all cursor-pointer ${
                  activeLayer === 'application' 
                    ? 'bg-cyan-950/30 border-cyan-500/50 shadow-[0_0_20px_rgba(0,240,255,0.15)]' 
                    : 'bg-black/40 border-white/5 hover:border-white/20'
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-3">
                    <span className="w-3 h-3 rounded-full bg-cyan-400"></span>
                    <h4 className="font-display font-bold text-white text-lg">Application Layer</h4>
                  </div>
                  <span className="text-xs font-mono text-cyan-400">Frontend Interfaces & User Interactions</span>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="p-3 bg-black/50 rounded-xl border border-white/5 text-xs font-mono text-gray-300">Visual Editor</div>
                  <div className="p-3 bg-black/50 rounded-xl border border-white/5 text-xs font-mono text-gray-300">Blockchain Explorer</div>
                  <div className="p-3 bg-black/50 rounded-xl border border-white/5 text-xs font-mono text-gray-300">AI Playground</div>
                  <div className="p-3 bg-black/50 rounded-xl border border-white/5 text-xs font-mono text-gray-300">Analytics Dashboard</div>
                </div>
              </div>

              {/* Layer 2: Service Layer */}
              <div 
                onClick={() => setActiveLayer('service')}
                className={`p-6 rounded-2xl border transition-all cursor-pointer ${
                  activeLayer === 'service' 
                    ? 'bg-blue-950/30 border-blue-500/50 shadow-[0_0_20px_rgba(0,80,255,0.15)]' 
                    : 'bg-black/40 border-white/5 hover:border-white/20'
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-3">
                    <span className="w-3 h-3 rounded-full bg-blue-400"></span>
                    <h4 className="font-display font-bold text-white text-lg">Service Layer</h4>
                  </div>
                  <span className="text-xs font-mono text-blue-400">Orchestration & Operational Services</span>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="p-3 bg-black/50 rounded-xl border border-white/5 text-xs font-mono text-gray-300">Workflow Engine</div>
                  <div className="p-3 bg-black/50 rounded-xl border border-white/5 text-xs font-mono text-gray-300">Smart Contract Registry</div>
                  <div className="p-3 bg-black/50 rounded-xl border border-white/5 text-xs font-mono text-gray-300">Model Inference Engine</div>
                  <div className="p-3 bg-black/50 rounded-xl border border-white/5 text-xs font-mono text-gray-300">Data Pipeline</div>
                </div>
              </div>

              {/* Layer 3: Core Layer */}
              <div 
                onClick={() => setActiveLayer('core')}
                className={`p-6 rounded-2xl border transition-all cursor-pointer ${
                  activeLayer === 'core' 
                    ? 'bg-purple-950/30 border-purple-500/50 shadow-[0_0_20px_rgba(150,0,255,0.15)]' 
                    : 'bg-black/40 border-white/5 hover:border-white/20'
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-3">
                    <span className="w-3 h-3 rounded-full bg-purple-400"></span>
                    <h4 className="font-display font-bold text-white text-lg">Core Layer</h4>
                  </div>
                  <span className="text-xs font-mono text-purple-400">Runtimes, Consensus & Vector DBs</span>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="p-3 bg-black/50 rounded-xl border border-white/5 text-xs font-mono text-gray-300">Runtime Engine</div>
                  <div className="p-3 bg-black/50 rounded-xl border border-white/5 text-xs font-mono text-gray-300">Consensus Mechanism</div>
                  <div className="p-3 bg-black/50 rounded-xl border border-white/5 text-xs font-mono text-gray-300">LLM Framework</div>
                  <div className="p-3 bg-black/50 rounded-xl border border-white/5 text-xs font-mono text-gray-300">Vector Database</div>
                </div>
              </div>

              {/* Layer 4: Infrastructure Layer */}
              <div 
                onClick={() => setActiveLayer('infrastructure')}
                className={`p-6 rounded-2xl border transition-all cursor-pointer ${
                  activeLayer === 'infrastructure' 
                    ? 'bg-emerald-950/30 border-emerald-500/50 shadow-[0_0_20px_rgba(0,255,150,0.15)]' 
                    : 'bg-black/40 border-white/5 hover:border-white/20'
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-3">
                    <span className="w-3 h-3 rounded-full bg-emerald-400"></span>
                    <h4 className="font-display font-bold text-white text-lg">Infrastructure Layer</h4>
                  </div>
                  <span className="text-xs font-mono text-emerald-400">Hardware, Containers & Storage</span>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="p-3 bg-black/50 rounded-xl border border-white/5 text-xs font-mono text-gray-300">Container Orchestration</div>
                  <div className="p-3 bg-black/50 rounded-xl border border-white/5 text-xs font-mono text-gray-300">Blockchain Network</div>
                  <div className="p-3 bg-black/50 rounded-xl border border-white/5 text-xs font-mono text-gray-300">GPU Acceleration</div>
                  <div className="p-3 bg-black/50 rounded-xl border border-white/5 text-xs font-mono text-gray-300">Decentralized Storage</div>
                </div>
              </div>
            </div>
          </div>
        </section>


        {/* AGENTI AI VERIFICABILI SECTION */}
        <section id="agenti-ai" className="max-w-7xl mx-auto px-6 mb-36 pt-16 border-t border-white/5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="h-px w-12 bg-cyan-500"></div>
                <span className="text-cyan-400 font-mono text-xs tracking-widest uppercase">Verifiable Autonomous Agents</span>
              </div>
              <h2 className="text-4xl md:text-5xl font-display font-bold text-white tracking-tight">Agenti AI Verificabili</h2>
            </div>
            <p className="text-gray-400 max-w-sm md:text-right text-sm font-light">
              Intelligenza artificiale con identità crittografica verificabile tramite Ethereum Name Service e protocolli W3C.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Pillar 1 */}
            <div className="p-8 rounded-3xl bg-[#050810] border border-white/10 hover:border-cyan-500/30 transition-all flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-cyan-950/40 border border-cyan-500/30 flex items-center justify-center mb-6 text-cyan-400">
                  <Key size={24} />
                </div>
                <h3 className="text-2xl font-display font-bold text-white mb-4">Identità ENS Verificabile</h3>
                <p className="text-gray-400 text-sm leading-relaxed font-light mb-6">
                  Ogni agente AI possiede un identificativo univoco registrato su Ethereum Name Service (es. <code className="text-cyan-400 font-mono bg-black/60 px-2 py-1 rounded">agent-1.ta2ma.eth</code>) che funge da anchor point per metadati, attestazioni e verifiche crittografiche, garantendo autenticità e non-repudiation.
                </p>
              </div>
              <div className="p-4 bg-black/40 rounded-xl border border-white/5 flex items-center justify-between font-mono text-xs">
                <span className="text-gray-500">ENS RESOLVER:</span>
                <span className="text-cyan-400">0x71C88e...3A9f</span>
              </div>
            </div>

            {/* Pillar 2 */}
            <div className="p-8 rounded-3xl bg-[#050810] border border-white/10 hover:border-blue-500/30 transition-all flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-blue-950/40 border border-blue-500/30 flex items-center justify-center mb-6 text-blue-400">
                  <FileText size={24} />
                </div>
                <h3 className="text-2xl font-display font-bold text-white mb-4">Audit Trail Immutabile</h3>
                <p className="text-gray-400 text-sm leading-relaxed font-light mb-6">
                  Registrazione on-chain di hash crittografici per ogni operazione critica, implementando un sistema di verifica multi-livello con timestamp, firme digitali ECDSA e zero-knowledge proofs (ZKP) per garantire integrità e verificabilità.
                </p>
              </div>
              <div className="p-4 bg-black/40 rounded-xl border border-white/5 flex items-center justify-between font-mono text-xs">
                <span className="text-gray-500">PROOF TYPE:</span>
                <span className="text-blue-400">ECDSA + ZK-SNARKs</span>
              </div>
            </div>

            {/* Pillar 3 */}
            <div className="p-8 rounded-3xl bg-[#050810] border border-white/10 hover:border-purple-500/30 transition-all flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-purple-950/40 border border-purple-500/30 flex items-center justify-center mb-6 text-purple-400">
                  <Lock size={24} />
                </div>
                <h3 className="text-2xl font-display font-bold text-white mb-4">Secure Enclaves</h3>
                <p className="text-gray-400 text-sm leading-relaxed font-light mb-6">
                  Generazione e gestione di chiavi crittografiche in ambienti hardware-isolated (Intel SGX, AMD SEV) con rotazione automatica e revoca immediata, implementando un modello di sicurezza defense-in-depth con multiple attestazioni.
                </p>
              </div>
              <div className="p-4 bg-black/40 rounded-xl border border-white/5 flex items-center justify-between font-mono text-xs">
                <span className="text-gray-500">HARDWARE ENCLAVE:</span>
                <span className="text-purple-400">INTEL SGX / AMD SEV</span>
              </div>
            </div>

            {/* Pillar 4 */}
            <div className="p-8 rounded-3xl bg-[#050810] border border-white/10 hover:border-emerald-500/30 transition-all flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-emerald-950/40 border border-emerald-500/30 flex items-center justify-center mb-6 text-emerald-400">
                  <Globe size={24} />
                </div>
                <h3 className="text-2xl font-display font-bold text-white mb-4">Interoperabilità W3C</h3>
                <p className="text-gray-400 text-sm leading-relaxed font-light mb-6">
                  Implementazione di Decentralized Identifiers (DIDs) e Verifiable Credentials conformi agli standard W3C, garantendo interoperabilità con altri sistemi di identità decentralizzata e framework di verifica cross-platform.
                </p>
              </div>
              <div className="p-4 bg-black/40 rounded-xl border border-white/5 flex items-center justify-between font-mono text-xs">
                <span className="text-gray-500">STANDARD:</span>
                <span className="text-emerald-400">W3C DID v1.0 COMPLIANT</span>
              </div>
            </div>
          </div>
        </section>


        {/* DCM HUB CONTROL CENTER (Real-time Firebase Synchronization) */}
        <section id="dcm-hub" className="max-w-7xl mx-auto px-6 mb-36 pt-16 border-t border-white/5 relative z-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="h-px w-12 bg-cyan-500"></div>
                <span className="text-cyan-400 font-mono text-xs tracking-widest uppercase">Console Real-time</span>
              </div>
              <h2 className="text-4xl md:text-5xl font-display font-bold text-white tracking-tight">DCM Control Center</h2>
            </div>
            <p className="text-gray-400 max-w-sm md:text-right text-sm">
              Sperimenta la sincronizzazione in tempo reale di nodi fisici e compiti computazionali (Tasks) orchestrati via Firestore.
            </p>
          </div>

          {!user ? (
            // Secure OAuth Prompt State
            <div className="p-8 md:p-16 rounded-[2.5rem] bg-gradient-to-br from-[#070b13] to-[#04060a] border border-cyan-500/20 text-center relative overflow-hidden shadow-2xl">
              <div className="absolute top-0 right-0 p-32 bg-cyan-500/5 blur-[120px] rounded-full pointer-events-none"></div>
              
              <div className="w-16 h-16 mx-auto bg-cyan-950/40 rounded-2xl border border-cyan-500/30 flex items-center justify-center mb-8 backdrop-blur-md">
                <Shield className="text-cyan-400" size={28} />
              </div>

              <h3 className="text-2xl md:text-3xl font-display font-bold text-white mb-4">Connettiti alla Rete TA2MA</h3>
              <p className="text-gray-400 mb-8 max-w-xl mx-auto text-base font-light leading-relaxed">
                Per ragioni di sicurezza crittografica e conformità zero-trust, l'invio di task e il monitoraggio del mesh network richiede un'autenticazione sicura. Effettua l'accesso per registrare i tuoi nodi ed inviare carichi di lavoro computazionali in tempo reale.
              </p>

              <button 
                onClick={handleLogin}
                className="px-8 py-4 bg-white text-black font-bold rounded-xl hover:bg-gray-200 transition-all flex items-center gap-3 mx-auto shadow-[0_0_25px_rgba(255,255,255,0.15)] hover:shadow-[0_0_35px_rgba(255,255,255,0.3)] cursor-pointer"
              >
                <LogIn size={18} /> Accedi con Google Secure Gateway
              </button>
            </div>
          ) : (
            // Connected Dashboard State
            <div className="space-y-10">
              
              {/* Telemetry Overview Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-[#05070d] border border-white/10 p-6 rounded-2xl relative overflow-hidden shadow-md">
                  <div className="absolute top-0 right-0 p-10 bg-cyan-500/5 blur-3xl rounded-full"></div>
                  <p className="text-xs font-mono text-gray-500 uppercase tracking-widest mb-1.5">Task in Coda (DCM)</p>
                  <p className="text-3xl font-display font-bold text-cyan-400">{tasks.length}</p>
                </div>
                
                <div className="bg-[#05070d] border border-white/10 p-6 rounded-2xl relative overflow-hidden shadow-md">
                  <div className="absolute top-0 right-0 p-10 bg-green-500/5 blur-3xl rounded-full"></div>
                  <p className="text-xs font-mono text-gray-500 uppercase tracking-widest mb-1.5">Task Certificati</p>
                  <p className="text-3xl font-display font-bold text-emerald-400">
                    {tasks.filter(t => t.status === 'completed').length}
                  </p>
                </div>

                <div className="bg-[#05070d] border border-white/10 p-6 rounded-2xl relative overflow-hidden shadow-md">
                  <div className="absolute top-0 right-0 p-10 bg-blue-500/5 blur-3xl rounded-full"></div>
                  <p className="text-xs font-mono text-gray-500 uppercase tracking-widest mb-1.5">Nodi Edge Attivi (Swarm)</p>
                  <p className="text-3xl font-display font-bold text-blue-400">{nodes.length}</p>
                </div>

                <div className="bg-[#05070d] border border-white/10 p-6 rounded-2xl relative overflow-hidden shadow-md">
                  <div className="absolute top-0 right-0 p-10 bg-purple-500/5 blur-3xl rounded-full"></div>
                  <p className="text-xs font-mono text-gray-500 uppercase tracking-widest mb-1.5">Carico Medio Rete</p>
                  <p className="text-3xl font-display font-bold text-purple-400">
                    {nodes.length > 0 
                      ? Math.round(nodes.reduce((acc, n) => acc + (n.load || 0), 0) / nodes.length) 
                      : 0}%
                  </p>
                </div>
              </div>

              {/* Console Two-Column Controls */}
              <div className="grid lg:grid-cols-12 gap-8 items-start">
                
                {/* COLUMN 1: DCM Task Dispatcher */}
                <div className="lg:col-span-7 bg-[#05070d] border border-white/10 p-6 md:p-8 rounded-3xl relative">
                  <div className="flex items-center justify-between mb-8 pb-4 border-b border-white/5">
                    <h3 className="text-xl font-display font-bold text-white flex items-center gap-2.5">
                      <Terminal className="text-cyan-400" size={20} /> DCM Task Dispatcher
                    </h3>
                    <span className="text-xs font-mono bg-cyan-500/10 text-cyan-400 px-3 py-1 rounded-full border border-cyan-500/20 uppercase">
                      Orchestrator
                    </span>
                  </div>

                  {/* Task Form */}
                  <form onSubmit={handleAddTask} className="space-y-4 mb-10">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-mono text-gray-500 uppercase tracking-wider">Titolo del Task</label>
                        <input 
                          type="text" 
                          required
                          value={newTaskTitle}
                          onChange={(e) => setNewTaskTitle(e.target.value)}
                          placeholder="es. Analisi Flusso Mesh RNS" 
                          className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white font-sans placeholder:text-gray-600 focus:outline-none focus:border-cyan-500/50 transition-all"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-mono text-gray-500 uppercase tracking-wider">Difficoltà Computazionale</label>
                        <select 
                          value={newTaskDifficulty}
                          onChange={(e) => setNewTaskDifficulty(e.target.value as any)}
                          className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white font-sans focus:outline-none focus:border-cyan-500/50 transition-all cursor-pointer"
                        >
                          <option value="low">Low Complexity (1 Credits)</option>
                          <option value="medium">Medium Complexity (3 Credits)</option>
                          <option value="high">High Complexity (10 Credits)</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-mono text-gray-500 uppercase tracking-wider">Descrizione Payload / Istruzioni</label>
                      <textarea 
                        required
                        value={newTaskDesc}
                        onChange={(e) => setNewTaskDesc(e.target.value)}
                        placeholder="Descrivi dettagliatamente l'operazione che SwarmOS deve eseguire ed attestare sulla TA2MA Chain..." 
                        rows={3}
                        className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white font-sans placeholder:text-gray-600 focus:outline-none focus:border-cyan-500/50 transition-all resize-none"
                      />
                    </div>

                    {taskError && (
                      <div className="p-3 bg-red-950/20 border border-red-500/20 rounded-xl flex items-center gap-2.5 text-xs text-red-400">
                        <AlertCircle size={14} /> {taskError}
                      </div>
                    )}

                    <button 
                      type="submit" 
                      disabled={isCreatingTask}
                      className="w-full py-3.5 bg-cyan-400 text-black font-bold rounded-xl hover:bg-cyan-300 transition-all font-mono text-xs flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_15px_rgba(0,240,255,0.15)] disabled:opacity-50"
                    >
                      {isCreatingTask ? (
                        <>
                          <Loader className="animate-spin" size={14} /> DISPATCHING TO SWARM...
                        </>
                      ) : (
                        <>
                          <Plus size={14} /> DISPATCH NEW COMPUTE TASK
                        </>
                      )}
                    </button>
                  </form>

                  {/* Tasks List */}
                  <div className="space-y-4">
                    <h4 className="text-xs font-mono text-gray-400 uppercase tracking-wider pb-2 border-b border-white/5">
                      Task Attivi in Tempo Reale ({tasks.length})
                    </h4>

                    {tasks.length === 0 ? (
                      <div className="py-12 text-center text-gray-500 text-sm font-light">
                        Nessun task in esecuzione. Dispatche un compito sopra!
                      </div>
                    ) : (
                      <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                        <AnimatePresence mode="popLayout">
                          {tasks.map(task => (
                            <motion.div 
                              key={task.id} 
                              layout
                              initial={{ opacity: 0, y: -20, scale: 0.95 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.9, y: 10, transition: { duration: 0.2 } }}
                              transition={{ duration: 0.35, ease: [0.215, 0.61, 0.355, 1] }}
                              className="p-4 bg-black/30 border border-white/5 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4 group hover:border-cyan-500/20 transition-colors"
                            >
                              <div className="space-y-1 flex-1">
                                <div className="flex items-center gap-2.5">
                                  <h5 className="font-display font-bold text-white text-base">{task.title}</h5>
                                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full uppercase tracking-wider ${
                                    task.difficulty === 'high' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                                    task.difficulty === 'medium' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' :
                                    'bg-green-500/10 text-green-400 border border-green-500/20'
                                  }`}>
                                    {task.difficulty}
                                  </span>
                                </div>
                                <p className="text-xs text-gray-400 font-light line-clamp-2">{task.description}</p>
                                <p className="text-[10px] font-mono text-gray-600">ID: {task.id}</p>
                              </div>

                              <div className="flex items-center gap-3">
                                {task.status === 'pending' && (
                                  <button 
                                    onClick={() => handleCycleTaskStatus(task.id, task.status)}
                                    className="px-3 py-1.5 bg-yellow-500/10 hover:bg-yellow-500/20 border border-yellow-500/20 text-yellow-400 rounded-lg text-[10px] font-mono flex items-center gap-1 cursor-pointer transition-all animate-pulse"
                                  >
                                    <Sliders size={10} /> INIZIA EDGE
                                  </button>
                                )}
                                {task.status === 'processing' && (
                                  <button 
                                    onClick={() => handleCycleTaskStatus(task.id, task.status)}
                                    className="px-3 py-1.5 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20 text-blue-400 rounded-lg text-[10px] font-mono flex items-center gap-1 cursor-pointer transition-all"
                                  >
                                    <Sliders size={10} /> ATTESTA TASK
                                  </button>
                                )}
                                {task.status === 'completed' && (
                                  <span className="px-3 py-1 bg-green-500/10 border border-green-500/30 text-green-400 rounded-lg text-[10px] font-mono tracking-wider">
                                    ✓ CERTIFICATO ON-CHAIN
                                  </span>
                                )}
                                {task.status === 'failed' && (
                                  <span className="px-3 py-1 bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg text-[10px] font-mono tracking-wider">
                                    ✕ ANNULLATO / FALLITO
                                  </span>
                                )}

                                <button 
                                  onClick={() => handleDeleteTask(task.id)}
                                  className="p-2 text-gray-600 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all cursor-pointer"
                                  title="Cancella Task"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            </motion.div>
                          ))}
                        </AnimatePresence>
                      </div>
                    )}
                  </div>
                </div>

                {/* COLUMN 2: SwarmOS Edge Nodes */}
                <div className="lg:col-span-5 bg-[#05070d] border border-white/10 p-6 md:p-8 rounded-3xl relative">
                  <div className="flex items-center justify-between mb-8 pb-4 border-b border-white/5">
                    <h3 className="text-xl font-display font-bold text-white flex items-center gap-2.5">
                      <Cpu className="text-blue-400" size={20} /> SwarmOS Node Registry
                    </h3>
                    <span className="text-xs font-mono bg-blue-500/10 text-blue-400 px-3 py-1 rounded-full border border-blue-500/20 uppercase">
                      Edge Grid
                    </span>
                  </div>

                  {/* Node Form */}
                  <form onSubmit={handleAddNode} className="space-y-4 mb-10">
                    <div className="space-y-1.5">
                      <label className="text-xs font-mono text-gray-500 uppercase tracking-wider">Identificativo Nodo</label>
                      <input 
                        type="text" 
                        required
                        value={newNodeName}
                        onChange={(e) => setNewNodeName(e.target.value)}
                        placeholder="es. Mozzate-Edge-Beta-09" 
                        className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white font-sans placeholder:text-gray-600 focus:outline-none focus:border-blue-500/50 transition-all"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-mono text-gray-500 uppercase tracking-wider">Stato Iniziale</label>
                        <select 
                          value={newNodeStatus}
                          onChange={(e) => setNewNodeStatus(e.target.value as any)}
                          className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white font-sans focus:outline-none focus:border-blue-500/50 transition-all cursor-pointer"
                        >
                          <option value="online">Online</option>
                          <option value="syncing">Syncing</option>
                          <option value="offline">Offline</option>
                        </select>
                      </div>
                      
                      <div className="space-y-1.5">
                        <label className="text-xs font-mono text-gray-500 uppercase tracking-wider">CPU Load Iniziale</label>
                        <input 
                          type="number" 
                          required
                          min={0}
                          max={100}
                          value={newNodeLoad}
                          onChange={(e) => setNewNodeLoad(Number(e.target.value))}
                          className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white font-sans focus:outline-none focus:border-blue-500/50 transition-all"
                        />
                      </div>
                    </div>

                    {nodeError && (
                      <div className="p-3 bg-red-950/20 border border-red-500/20 rounded-xl flex items-center gap-2.5 text-xs text-red-400">
                        <AlertCircle size={14} /> {nodeError}
                      </div>
                    )}

                    <button 
                      type="submit" 
                      disabled={isCreatingNode}
                      className="w-full py-3.5 bg-blue-500 text-white font-bold rounded-xl hover:bg-blue-400 transition-all font-mono text-xs flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_15px_rgba(0,80,255,0.15)] disabled:opacity-50"
                    >
                      {isCreatingNode ? (
                        <>
                          <Loader className="animate-spin" size={14} /> REGISTRANDO NODO...
                        </>
                      ) : (
                        <>
                          <Plus size={14} /> REGISTER EDGE HARDWARE NODE
                        </>
                      )}
                    </button>
                  </form>

                  {/* Nodes List */}
                  <div className="space-y-4">
                    <h4 className="text-xs font-mono text-gray-400 uppercase tracking-wider pb-2 border-b border-white/5">
                      Nodi Edge Sincronizzati ({nodes.length})
                    </h4>

                    {nodes.length === 0 ? (
                      <div className="py-12 text-center text-gray-500 text-sm font-light">
                        Nessun nodo registrato su SwarmOS. Aggiungi il tuo primo nodo!
                      </div>
                    ) : (
                      <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                        <AnimatePresence mode="popLayout">
                          {nodes.map(node => (
                            <motion.div 
                              key={node.id} 
                              layout
                              initial={{ opacity: 0, y: -20, scale: 0.95 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.9, y: 10, transition: { duration: 0.2 } }}
                              transition={{ duration: 0.35, ease: [0.215, 0.61, 0.355, 1] }}
                              className="p-4 bg-black/30 border border-white/5 rounded-xl space-y-3 hover:border-blue-500/20 transition-colors"
                            >
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <span className={`w-2 h-2 rounded-full ${
                                    node.status === 'online' ? 'bg-emerald-400 animate-pulse' :
                                    node.status === 'syncing' ? 'bg-blue-400 animate-pulse' : 'bg-gray-600'
                                  }`}></span>
                                  <h5 className="font-display font-bold text-white text-sm">{node.name}</h5>
                                </div>

                                <div className="flex items-center gap-2">
                                  <button 
                                    onClick={() => handleCycleNodeStatus(node.id, node.status)}
                                    className="text-[10px] font-mono px-2 py-1 bg-white/5 hover:bg-white/10 rounded border border-white/10 text-gray-300 cursor-pointer transition-all"
                                    title="Cambia Stato"
                                  >
                                    STATO
                                  </button>
                                  <button 
                                    onClick={() => handleUpdateNodeLoad(node.id, node.load)}
                                    className="text-[10px] font-mono px-2 py-1 bg-white/5 hover:bg-white/10 rounded border border-white/10 text-gray-300 cursor-pointer transition-all"
                                    title="Simula Carico CPU"
                                  >
                                    LOAD
                                  </button>
                                  <button 
                                    onClick={() => handleDeleteNode(node.id)}
                                    className="p-1.5 text-gray-600 hover:text-red-400 rounded transition-all cursor-pointer"
                                    title="Rimuovi Nodo"
                                  >
                                    <Trash2 size={12} />
                                  </button>
                                </div>
                              </div>

                              <div className="space-y-1">
                                <div className="flex justify-between text-[10px] font-mono text-gray-500">
                                  <span>TELEMETRIA CPU LOAD</span>
                                  <span className={node.load > 80 ? 'text-red-400 font-bold' : node.load > 50 ? 'text-blue-400' : 'text-emerald-400'}>
                                    {node.load}%
                                  </span>
                                </div>
                                <div className="w-full h-1.5 bg-black rounded-full overflow-hidden border border-white/5">
                                  <div 
                                    className={`h-full transition-all duration-500 ${
                                      node.load > 80 ? 'bg-gradient-to-r from-red-500 to-pink-500' : 
                                      node.load > 50 ? 'bg-gradient-to-r from-blue-500 to-indigo-500' : 
                                      'bg-gradient-to-r from-emerald-500 to-cyan-500'
                                    }`}
                                    style={{ width: `${node.load}%` }}
                                  ></div>
                                </div>
                              </div>
                            </motion.div>
                          ))}
                        </AnimatePresence>
                      </div>
                    )}
                  </div>
                </div>

              </div>
            </div>
          )}
        </section>


        {/* CONNESSIONE WEB3 SECTION */}
        <section id="wallet" className="max-w-7xl mx-auto px-6 mb-36 pt-16 border-t border-white/5">
          <div className="p-8 md:p-14 rounded-3xl bg-gradient-to-br from-[#080d18] to-[#04060c] border border-cyan-500/20 relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 p-36 bg-cyan-500/5 blur-[120px] rounded-full pointer-events-none"></div>

            <div className="max-w-3xl mb-12">
              <div className="flex items-center gap-2 text-cyan-400 font-mono text-xs uppercase tracking-widest mb-3">
                <Wallet size={16} /> Web3 Decentralized Gateway
              </div>
              <h2 className="text-3xl md:text-5xl font-display font-bold text-white tracking-tight mb-4">
                Connessione Web3
              </h2>
              <p className="text-gray-400 text-base md:text-lg font-light leading-relaxed">
                Interagisci con la piattaforma TA2MA tramite il tuo wallet blockchain preferito. La piattaforma supporta connessioni wallet multi-chain con protocolli EIP-1193 e WalletConnect v2.0, abilitando autenticazione non-custodial, firma di transazioni ed interazione con smart contracts tramite interfaccia unificata.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-8 items-center">
              {/* Left Column: Wallet Status / Connect Button */}
              <div className="p-8 bg-black/50 border border-white/10 rounded-2xl space-y-6">
                <h3 className="text-xl font-display font-bold text-white flex items-center justify-between">
                  <span>Stato Connessione Wallet</span>
                  <span className={`text-xs font-mono px-3 py-1 rounded-full ${walletConnected ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' : 'bg-gray-800 text-gray-400'}`}>
                    {walletConnected ? 'DISPOSITIVO CONNESSO' : 'SCOLLEGATO'}
                  </span>
                </h3>

                {walletConnected ? (
                  <div className="space-y-4">
                    <div className="p-4 bg-cyan-950/20 border border-cyan-500/30 rounded-xl space-y-2">
                      <div className="flex justify-between text-xs font-mono">
                        <span className="text-gray-500">DOMINIO ENS:</span>
                        <span className="text-cyan-400 font-bold">{ensName}</span>
                      </div>
                      <div className="flex justify-between text-xs font-mono">
                        <span className="text-gray-500">INDIRIZZO ETH:</span>
                        <span className="text-white">{walletAddress}</span>
                      </div>
                      <div className="flex justify-between text-xs font-mono">
                        <span className="text-gray-500">RETE ATTIVA:</span>
                        <span className="text-purple-400">{walletNetwork}</span>
                      </div>
                    </div>

                    <button 
                      onClick={handleDisconnectWallet}
                      className="w-full py-3 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 font-mono text-xs rounded-xl transition-all cursor-pointer"
                    >
                      DISCONNETTI WALLET
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <p className="text-sm text-gray-400 font-light">
                      Connetti il tuo wallet (MetaMask, WalletConnect v2.0, Coinbase Wallet) per firmare operazioni ed attestare l'identità del tuo agente AI.
                    </p>

                    <button 
                      onClick={() => setIsWalletModalOpen(true)}
                      className="w-full py-4 bg-gradient-to-r from-cyan-400 to-blue-500 text-black font-bold rounded-xl font-mono text-xs tracking-wider uppercase hover:opacity-90 transition-all shadow-[0_0_20px_rgba(0,240,255,0.2)] cursor-pointer flex items-center justify-center gap-2"
                    >
                      <Wallet size={16} /> CONNETTI WALLET ORA
                    </button>
                  </div>
                )}
              </div>

              {/* Right Column: Key Benefits */}
              <div className="space-y-4">
                <h4 className="text-sm font-mono text-gray-400 uppercase tracking-wider mb-2">Vantaggi dell'Integrazione Web3</h4>
                
                <div className="flex items-start gap-3 p-3.5 bg-black/30 border border-white/5 rounded-xl">
                  <CheckCircle2 className="text-cyan-400 shrink-0 mt-0.5" size={18} />
                  <p className="text-sm text-gray-300 font-light"><strong className="text-white font-medium">Autenticazione non-custodial</strong> senza password tramite crittografia a chiave pubblica.</p>
                </div>

                <div className="flex items-start gap-3 p-3.5 bg-black/30 border border-white/5 rounded-xl">
                  <CheckCircle2 className="text-blue-400 shrink-0 mt-0.5" size={18} />
                  <p className="text-sm text-gray-300 font-light"><strong className="text-white font-medium">Firma crittografica</strong> di operazioni critiche ed invii di carico su rete distribuita.</p>
                </div>

                <div className="flex items-start gap-3 p-3.5 bg-black/30 border border-white/5 rounded-xl">
                  <CheckCircle2 className="text-purple-400 shrink-0 mt-0.5" size={18} />
                  <p className="text-sm text-gray-300 font-light"><strong className="text-white font-medium">Interazione diretta con smart contracts</strong> EVM su Ethereum, Polygon, Optimism ed Arbitrum.</p>
                </div>

                <div className="flex items-start gap-3 p-3.5 bg-black/30 border border-white/5 rounded-xl">
                  <CheckCircle2 className="text-emerald-400 shrink-0 mt-0.5" size={18} />
                  <p className="text-sm text-gray-300 font-light"><strong className="text-white font-medium">Verifica on-chain</strong> di attestazioni, credenziali W3C e reputazione dell'agente.</p>
                </div>
              </div>
            </div>
          </div>
        </section>


        {/* RICHIEDI UNA DEMO SECTION */}
        <section id="demo" className="max-w-5xl mx-auto px-6 mb-36 pt-16 border-t border-white/5">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-950/40 text-cyan-400 text-xs font-mono mb-4 border border-cyan-500/20 uppercase tracking-widest">
              <Send size={14} /> DEMO REQUEST
            </div>
            <h2 className="text-4xl md:text-5xl font-display font-bold text-white tracking-tight mb-4">
              Richiedi una Demo
            </h2>
            <p className="text-gray-400 text-base md:text-lg max-w-xl mx-auto font-light">
              Scopri come la tecnologia TA2MA può rivoluzionare il tuo approccio all'intelligenza artificiale con una demo personalizzata.
            </p>
          </div>

          <div className="p-8 md:p-12 rounded-3xl bg-[#05070f] border border-white/10 shadow-2xl relative">
            {isDemoSubmitted ? (
              <div className="py-12 text-center space-y-4">
                <div className="w-16 h-16 bg-emerald-950/40 border border-emerald-500/30 text-emerald-400 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 size={32} />
                </div>
                <h3 className="text-2xl font-display font-bold text-white">Richiesta Demo Inviata!</h3>
                <p className="text-gray-400 max-w-md mx-auto text-sm font-light">
                  Grazie per l'interesse. Un ingegnere del team TA2MA ti contatterà all'indirizzo email fornito entro 24 ore lavorative.
                </p>
                <button 
                  onClick={() => setIsDemoSubmitted(false)}
                  className="px-6 py-2.5 bg-white/5 hover:bg-white/10 text-white rounded-xl text-xs font-mono border border-white/10 transition-all cursor-pointer"
                >
                  INVIA UN'ALTRA RICHIESTA
                </button>
              </div>
            ) : (
              <form onSubmit={handleDemoSubmit} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-mono text-gray-400 uppercase tracking-wider">Nome Completo *</label>
                    <input 
                      type="text" 
                      required
                      value={demoFullName}
                      onChange={(e) => setDemoFullName(e.target.value)}
                      placeholder="Inserisci il tuo nome completo" 
                      className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3.5 text-sm text-white placeholder:text-gray-600 focus:outline-none focus:border-cyan-500/50 transition-all"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-mono text-gray-400 uppercase tracking-wider">Email Aziendale *</label>
                    <input 
                      type="email" 
                      required
                      value={demoEmail}
                      onChange={(e) => setDemoEmail(e.target.value)}
                      placeholder="La tua email aziendale" 
                      className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3.5 text-sm text-white placeholder:text-gray-600 focus:outline-none focus:border-cyan-500/50 transition-all"
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-mono text-gray-400 uppercase tracking-wider">Azienda *</label>
                    <input 
                      type="text" 
                      required
                      value={demoCompany}
                      onChange={(e) => setDemoCompany(e.target.value)}
                      placeholder="Nome della tua azienda" 
                      className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3.5 text-sm text-white placeholder:text-gray-600 focus:outline-none focus:border-cyan-500/50 transition-all"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-mono text-gray-400 uppercase tracking-wider">Telefono (Opzionale)</label>
                    <input 
                      type="tel" 
                      value={demoPhone}
                      onChange={(e) => setDemoPhone(e.target.value)}
                      placeholder="Numero di telefono (+39...)" 
                      className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3.5 text-sm text-white placeholder:text-gray-600 focus:outline-none focus:border-cyan-500/50 transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-mono text-gray-400 uppercase tracking-wider">Messaggio / Caso d'uso</label>
                  <textarea 
                    rows={4}
                    value={demoMessage}
                    onChange={(e) => setDemoMessage(e.target.value)}
                    placeholder="Descrivi brevemente il tuo caso d'uso o le tue esigenze specifiche..." 
                    className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3.5 text-sm text-white placeholder:text-gray-600 focus:outline-none focus:border-cyan-500/50 transition-all resize-none"
                  />
                </div>

                {/* Checkbox Aree di Interesse */}
                <div className="space-y-3 pt-2">
                  <label className="text-xs font-mono text-gray-400 uppercase tracking-wider block">Aree di Interesse</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      'Sviluppo Low-Code',
                      'Integrazione Blockchain',
                      'Intelligenza Artificiale',
                      'Identità Verificabile'
                    ].map((interest) => (
                      <button
                        key={interest}
                        type="button"
                        onClick={() => toggleInterest(interest)}
                        className={`p-3 rounded-xl border text-xs font-mono transition-all text-left flex items-center gap-2 cursor-pointer ${
                          demoInterests.includes(interest)
                            ? 'bg-cyan-950/40 border-cyan-500/50 text-cyan-400'
                            : 'bg-black/30 border-white/5 text-gray-400 hover:border-white/20'
                        }`}
                      >
                        <span className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                          demoInterests.includes(interest) ? 'border-cyan-400 bg-cyan-400 text-black' : 'border-gray-600'
                        }`}>
                          {demoInterests.includes(interest) && <Check size={12} />}
                        </span>
                        <span>{interest}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {demoError && (
                  <div className="p-3 bg-red-950/20 border border-red-500/20 rounded-xl text-xs text-red-400 flex items-center gap-2">
                    <AlertCircle size={14} /> {demoError}
                  </div>
                )}

                <button 
                  type="submit"
                  disabled={isSubmittingDemo}
                  className="w-full py-4 bg-cyan-400 text-black font-bold rounded-xl hover:bg-cyan-300 transition-all font-mono text-xs tracking-wider uppercase flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(0,240,255,0.2)] cursor-pointer disabled:opacity-50"
                >
                  {isSubmittingDemo ? (
                    <>
                      <Loader className="animate-spin" size={16} /> INVIO IN CORSO...
                    </>
                  ) : (
                    "RICHIEDI DEMO"
                  )}
                </button>
              </form>
            )}
          </div>
        </section>


        {/* LET'S BUILD TOGETHER CALLOUT */}
        <section className="max-w-5xl mx-auto px-6 mb-36">
          <div className="p-10 md:p-16 rounded-[2.5rem] bg-gradient-to-r from-cyan-950/40 via-blue-950/30 to-purple-950/40 border border-cyan-500/30 text-center relative overflow-hidden shadow-2xl">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-cyan-500/10 via-transparent to-transparent pointer-events-none"></div>

            <h2 className="text-3xl sm:text-4xl md:text-5xl font-display font-bold text-white tracking-tight mb-4">
              Let's build TA2MA Dev.Chain Together.
            </h2>
            <p className="text-gray-300 max-w-2xl mx-auto text-base md:text-lg font-light leading-relaxed mb-8">
              Unisciti alla rivoluzione dell'intelligenza artificiale verificabile e contribuisci a costruire il futuro della tecnologia blockchain-based.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <a 
                href="https://github.com/TheWolfOfChain/TA2MA" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-full sm:w-auto px-8 py-4 bg-cyan-400 text-black font-bold rounded-xl text-xs font-mono uppercase tracking-wider hover:bg-cyan-300 transition-all shadow-[0_0_20px_rgba(0,240,255,0.2)] flex items-center justify-center gap-2"
              >
                <Github size={16} /> CONTRIBUISCI AL PROGETTO
              </a>
              <button 
                onClick={() => document.getElementById('demo')?.scrollIntoView({ behavior: 'smooth' })}
                className="w-full sm:w-auto px-8 py-4 bg-white/10 text-white font-bold rounded-xl text-xs font-mono uppercase tracking-wider hover:bg-white/20 transition-all border border-white/20 flex items-center justify-center gap-2 cursor-pointer"
              >
                INIZIA ORA <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </section>

      </main>

      {/* FOOTER & CONTACT INFO */}
      <footer className="border-t border-white/10 bg-[#020308] pt-16 pb-12 relative z-10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-16">
            
            {/* Col 1: Brand Info */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 flex justify-center items-center font-bold text-white text-lg">
                  T
                </div>
                <span className="text-white font-display font-bold text-xl tracking-widest uppercase">TA2MA</span>
              </div>
              <p className="text-gray-400 text-xs leading-relaxed font-light">
                Tecnologia blockchain-based per agenti AI con identità verificabile tramite Ethereum Name Service e altri protocolli Web3.
              </p>
              <div className="text-xs font-mono text-cyan-400">
                Let's build TA2MA Dev.Chain Together.
              </div>
            </div>

            {/* Col 2: Navigation Links */}
            <div>
              <h3 className="text-white font-display font-semibold mb-4 uppercase tracking-wider text-xs">Navigazione</h3>
              <ul className="space-y-2.5 text-xs text-gray-400">
                <li><a href="#hero" className="hover:text-cyan-400 transition-colors">Home</a></li>
                <li><a href="#features" className="hover:text-cyan-400 transition-colors">Caratteristiche</a></li>
                <li><a href="#dev-chain-model" className="hover:text-cyan-400 transition-colors">Dev.Chain.Model</a></li>
                <li><a href="#agenti-ai" className="hover:text-cyan-400 transition-colors">Agenti AI</a></li>
                <li><a href="#dcm-hub" className="hover:text-cyan-400 transition-colors">DCM Control Hub</a></li>
                <li><a href="#offices" className="hover:text-cyan-400 transition-colors">Tech Labs</a></li>
                <li><a href="#demo" className="hover:text-cyan-400 transition-colors">Richiedi Demo</a></li>
              </ul>
            </div>

            {/* Col 3: Tecnologia */}
            <div>
              <h3 className="text-white font-display font-semibold mb-4 uppercase tracking-wider text-xs">Tecnologia</h3>
              <ul className="space-y-2.5 text-xs text-gray-400 font-mono">
                <li>DEV - Low-Code</li>
                <li>CHAIN - Blockchain EVM</li>
                <li>MODEL - AI Avanzata & RAG</li>
                <li>Secure Enclaves (Intel SGX)</li>
                <li>Interoperabilità W3C DIDs</li>
              </ul>
            </div>

            {/* Col 4: Contatti */}
            <div className="space-y-3">
              <h3 className="text-white font-display font-semibold mb-4 uppercase tracking-wider text-xs">Contatti</h3>
              
              <div className="flex items-start gap-2.5 text-xs text-gray-300">
                <Building className="text-cyan-400 shrink-0 mt-0.5" size={14} />
                <div>
                  <p className="font-bold text-white">TA2MA LLC</p>
                  <p className="text-gray-400 font-light">Delaware, USA</p>
                  <p className="text-gray-400 font-light">Milano, Italy</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 text-xs text-gray-300 pt-1">
                <Mail className="text-cyan-400 shrink-0" size={14} />
                <a href="mailto:dev.chainmodel@ta2ma.it" className="hover:text-cyan-400 font-mono text-cyan-300 transition-colors">dev.chainmodel@ta2ma.it</a>
              </div>
            </div>

          </div>

          {/* SOCIAL MEDIA FOOTER COMPONENT */}
          <div className="py-8 my-8 border border-white/10 bg-[#050812]/80 backdrop-blur-md rounded-2xl p-6 md:p-8 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none"></div>
            
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
              <div className="space-y-1.5 max-w-xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/60 text-cyan-400 text-[10px] font-mono border border-cyan-500/30 uppercase tracking-widest">
                  <Globe size={12} /> COMMUNITY & OFFICIAL ECOSYSTEM
                </div>
                <h4 className="text-xl font-display font-bold text-white tracking-tight">
                  Connettiti con TA2MA Protocol
                </h4>
                <p className="text-xs text-gray-400 font-light leading-relaxed">
                  Rimani aggiornato sugli sviluppi dell'infrastruttura Dev.Chain.Model, rilasci open source, discussioni della community e aggiornamenti per sviluppatori AI & Web3.
                </p>
              </div>

              {/* Social Icons Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 w-full lg:w-auto">
                {[
                  {
                    name: "Twitter / X",
                    handle: "@TA2MA_Protocol",
                    url: "https://twitter.com/TA2MA_Protocol",
                    badge: "Updates",
                    icon: (
                      <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                      </svg>
                    )
                  },
                  {
                    name: "LinkedIn",
                    handle: "TA2MA Protocol",
                    url: "https://linkedin.com/company/ta2ma",
                    badge: "Corporate",
                    icon: (
                      <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.25V10.9H6.46M7.86 6.7a1.62 1.62 0 1 0 1.62 1.62A1.62 1.62 0 0 0 7.86 6.7z"/>
                      </svg>
                    )
                  },
                  {
                    name: "Discord",
                    handle: "TA2MA Devs",
                    url: "https://discord.gg/ta2ma",
                    badge: "Community",
                    icon: (
                      <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                        <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/>
                      </svg>
                    )
                  },
                  {
                    name: "GitHub",
                    handle: "TA2MA Org",
                    url: "https://github.com/TheWolfOfChain/TA2MA",
                    badge: "Code",
                    icon: (
                      <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                        <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
                      </svg>
                    )
                  }
                ].map((social) => (
                  <a
                    key={social.name}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3.5 rounded-xl bg-[#070b16] border border-white/10 hover:border-cyan-500/50 hover:bg-cyan-950/30 transition-all flex flex-col items-center justify-center text-center group shadow-lg hover:shadow-[0_0_20px_rgba(0,240,255,0.2)] cursor-pointer"
                  >
                    <div className="text-gray-400 group-hover:text-cyan-400 transition-colors mb-1.5 group-hover:scale-110 transform duration-200">
                      {social.icon}
                    </div>
                    <span className="font-display font-bold text-white text-xs group-hover:text-cyan-300 transition-colors">
                      {social.name}
                    </span>
                    <span className="text-[10px] font-mono text-gray-400 group-hover:text-gray-300 transition-colors mt-0.5">
                      {social.handle}
                    </span>
                    <span className="mt-2 text-[9px] font-mono px-2 py-0.5 rounded-full bg-white/5 text-cyan-400 border border-white/10 group-hover:border-cyan-500/30">
                      {social.badge}
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-mono text-gray-500">
            <p>© 2026 TA2MA LLC. Tutti i diritti riservati.</p>
            <p className="text-cyan-400">TA2MA DEV.CHAIN.MODEL PROTOCOL</p>
          </div>
        </div>
      </footer>


      {/* WEB3 WALLET MODAL */}
      <AnimatePresence>
        {isWalletModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsWalletModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />

            {/* Modal Box */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md bg-[#080d18] border border-cyan-500/30 rounded-3xl p-6 md:p-8 shadow-2xl z-10 overflow-hidden"
            >
              <button 
                onClick={() => setIsWalletModalOpen(false)}
                className="absolute top-5 right-5 text-gray-400 hover:text-white p-2 rounded-full bg-white/5 hover:bg-white/10 transition-all cursor-pointer"
              >
                <X size={16} />
              </button>

              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-cyan-950 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
                  <Wallet size={20} />
                </div>
                <div>
                  <h3 className="font-display font-bold text-white text-lg">Connetti Wallet Web3</h3>
                  <p className="text-xs font-mono text-gray-400">SELEZIONA PROVIDER DECENTRALIZZATO</p>
                </div>
              </div>

              {isConnectingWallet ? (
                <div className="py-12 text-center space-y-4">
                  <Loader className="animate-spin text-cyan-400 mx-auto" size={32} />
                  <p className="text-sm font-mono text-white">CONNESSIONE A {selectedWallet?.toUpperCase()}...</p>
                  <p className="text-xs text-gray-400 font-light">In attesa dell'approvazione crittografica nel wallet...</p>
                </div>
              ) : (
                <div className="space-y-3">
                  <button 
                    onClick={() => handleConnectWalletProvider('MetaMask')}
                    className="w-full p-4 rounded-2xl bg-black/40 hover:bg-cyan-950/30 border border-white/10 hover:border-cyan-500/40 transition-all flex items-center justify-between group cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 font-bold text-xs">
                        🦊
                      </div>
                      <div className="text-left">
                        <p className="font-display font-bold text-white text-sm group-hover:text-cyan-400 transition-colors">MetaMask</p>
                        <p className="text-[10px] font-mono text-gray-500">EIP-1193 Standard Browser Extension</p>
                      </div>
                    </div>
                    <ChevronRight size={16} className="text-gray-500 group-hover:text-cyan-400 transition-colors" />
                  </button>

                  <button 
                    onClick={() => handleConnectWalletProvider('WalletConnect')}
                    className="w-full p-4 rounded-2xl bg-black/40 hover:bg-cyan-950/30 border border-white/10 hover:border-cyan-500/40 transition-all flex items-center justify-between group cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 font-bold text-xs">
                        🔗
                      </div>
                      <div className="text-left">
                        <p className="font-display font-bold text-white text-sm group-hover:text-cyan-400 transition-colors">WalletConnect v2.0</p>
                        <p className="text-[10px] font-mono text-gray-500">QR Scan Mobile & Multi-chain Protocol</p>
                      </div>
                    </div>
                    <ChevronRight size={16} className="text-gray-500 group-hover:text-cyan-400 transition-colors" />
                  </button>

                  <button 
                    onClick={() => handleConnectWalletProvider('Coinbase Wallet')}
                    className="w-full p-4 rounded-2xl bg-black/40 hover:bg-cyan-950/30 border border-white/10 hover:border-cyan-500/40 transition-all flex items-center justify-between group cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-blue-600/10 border border-blue-600/30 flex items-center justify-center text-blue-400 font-bold text-xs">
                        🛡️
                      </div>
                      <div className="text-left">
                        <p className="font-display font-bold text-white text-sm group-hover:text-cyan-400 transition-colors">Coinbase Wallet</p>
                        <p className="text-[10px] font-mono text-gray-500">Self-Custodial Smart Wallet</p>
                      </div>
                    </div>
                    <ChevronRight size={16} className="text-gray-500 group-hover:text-cyan-400 transition-colors" />
                  </button>

                  <div className="pt-4 text-center">
                    <p className="text-[10px] font-mono text-gray-500">
                      Connettendo il tuo wallet accetti i termini di attesta e non-repudiation di TA2MA Protocol.
                    </p>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}

// Reusable animated feature card
function FeatureCard({ icon, title, description, details }: { icon: React.ReactNode, title: string, description: string, details?: string }) {
  const [isOpen, setIsOpen] = React.useState(false);

  return (
    <motion.div 
      layout
      whileHover={{ y: -5 }}
      onClick={() => setIsOpen(!isOpen)}
      className="p-8 rounded-3xl bg-[#060912] border border-white/10 hover:border-cyan-500/30 hover:bg-[#090e1c] transition-all group cursor-pointer overflow-hidden relative shadow-lg flex flex-col justify-between"
    >
      <div>
        <div className="w-12 h-12 rounded-xl bg-black border border-white/10 flex items-center justify-center mb-6 shadow-inner group-hover:border-cyan-500/40 transition-colors">
          {icon}
        </div>
        
        <h3 className="text-xl font-display font-bold text-white mb-3 flex items-center justify-between">
          <span>{title}</span>
          <span className={`text-[10px] font-mono px-2.5 py-1 rounded-full transition-colors ${isOpen ? 'bg-cyan-500/20 text-cyan-400' : 'bg-white/5 text-gray-500 group-hover:text-gray-300'}`}>
            {isOpen ? 'MENO' : 'INFO'}
          </span>
        </h3>
        
        <p className="text-gray-400 leading-relaxed text-sm font-light mb-4">{description}</p>
        
        {isOpen && details && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="pt-4 border-t border-white/10 text-xs text-cyan-300 font-light leading-relaxed"
          >
            {details}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}

export default App;
