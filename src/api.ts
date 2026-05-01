import { 
  db, 
  auth, 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  query, 
  where, 
  onSnapshot, 
  orderBy, 
  limit,
  serverTimestamp,
  handleFirestoreError,
  OperationType
} from './firebase';

export const api = {
  auth: {
    register: async (name: string, phoneNumber: string, role: string, email: string) => {
      try {
        const uid = auth.currentUser?.uid;
        if (!uid) throw new Error('User not authenticated');
        
        const isBootstrapAdmin = email === 'suryagayathrysooryajith@gmail.com' || email === 'admin@gmail.com';
        const finalRole = isBootstrapAdmin ? 'admin' : role;
        const approved = isBootstrapAdmin;

        const userProfile = {
          uid,
          name,
          email,
          phoneNumber,
          role: finalRole,
          approved,
          createdAt: serverTimestamp(),
        };
        await setDoc(doc(db, 'users', uid), userProfile);
        return userProfile;
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, 'users');
      }
    },
    getProfile: async () => {
      try {
        const uid = auth.currentUser?.uid;
        if (!uid) return null;
        const docRef = doc(db, 'users', uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          return docSnap.data();
        }
        return null;
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, 'users');
      }
    },
  },
  admin: {
    getUsers: async () => {
      try {
        const q = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, 'users');
      }
    },
    subscribeUsers: (callback: (users: any[]) => void) => {
      return onSnapshot(query(collection(db, 'users'), orderBy('createdAt', 'desc')), (snapshot) => {
        const users = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        callback(users);
      }, (error) => {
        handleFirestoreError(error, OperationType.GET, 'users');
      });
    },
    approveUser: async (userId: string) => {
      try {
        await updateDoc(doc(db, 'users', userId), { approved: true });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `users/${userId}`);
      }
    },
    updateRole: async (userId: string, role: string) => {
      try {
        await updateDoc(doc(db, 'users', userId), { role });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `users/${userId}`);
      }
    },
  },
  notes: {
    getAll: async () => {
      try {
        const q = query(collection(db, 'notes'), orderBy('createdAt', 'desc'));
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, 'notes');
      }
    },
    subscribeNotes: (callback: (notes: any[]) => void) => {
      return onSnapshot(query(collection(db, 'notes'), orderBy('createdAt', 'desc')), (snapshot) => {
        const notes = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        callback(notes);
      }, (error) => {
        handleFirestoreError(error, OperationType.GET, 'notes');
      });
    },
    create: async (note: any) => {
      try {
        const docRef = doc(collection(db, 'notes'));
        const newNote = { ...note, createdAt: serverTimestamp() };
        await setDoc(docRef, newNote);
        return { id: docRef.id, ...newNote };
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, 'notes');
      }
    },
  },
  attendance: {
    getSessions: async () => {
      try {
        const uid = auth.currentUser?.uid;
        const q = query(collection(db, 'attendance_sessions'), where('facultyId', '==', uid), orderBy('createdAt', 'desc'));
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, 'attendance_sessions');
      }
    },
    subscribeSessions: (callback: (sessions: any[]) => void) => {
      const uid = auth.currentUser?.uid;
      const q = query(collection(db, 'attendance_sessions'), where('facultyId', '==', uid), orderBy('createdAt', 'desc'));
      return onSnapshot(q, (snapshot) => {
        const sessions = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        callback(sessions);
      }, (error) => {
        handleFirestoreError(error, OperationType.GET, 'attendance_sessions');
      });
    },
    subscribeRecords: (callback: (records: any[]) => void) => {
      const uid = auth.currentUser?.uid;
      const q = query(collection(db, 'attendance_records'), where('studentId', '==', uid), orderBy('timestamp', 'desc'));
      return onSnapshot(q, (snapshot) => {
        const records = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        callback(records);
      }, (error) => {
        handleFirestoreError(error, OperationType.GET, 'attendance_records');
      });
    },
    createSession: async (session: any) => {
      try {
        const uid = auth.currentUser?.uid;
        const docRef = doc(collection(db, 'attendance_sessions'));
        const newSession = { ...session, facultyId: uid, createdAt: serverTimestamp() };
        await setDoc(docRef, newSession);
        return { id: docRef.id, ...newSession };
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, 'attendance_sessions');
      }
    },
    markAttendance: async (sessionId: string) => {
      try {
        const uid = auth.currentUser?.uid;
        const docRef = doc(collection(db, 'attendance_records'));
        await setDoc(docRef, {
          sessionId,
          studentId: uid,
          timestamp: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, 'attendance_records');
      }
    },
  },
  library: {
    getBooks: async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'books'));
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, 'books');
      }
    },
    subscribeBooks: (callback: (books: any[]) => void) => {
      return onSnapshot(collection(db, 'books'), (snapshot) => {
        const books = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        callback(books);
      }, (error) => {
        handleFirestoreError(error, OperationType.GET, 'books');
      });
    },
    getIssued: async () => {
      try {
        const uid = auth.currentUser?.uid;
        const q = query(collection(db, 'issued_books'), where('studentId', '==', uid));
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, 'issued_books');
      }
    },
    subscribeIssued: (callback: (issued: any[]) => void) => {
      const uid = auth.currentUser?.uid;
      const q = query(collection(db, 'issued_books'), where('studentId', '==', uid));
      return onSnapshot(q, (snapshot) => {
        const issued = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        callback(issued);
      }, (error) => {
        handleFirestoreError(error, OperationType.GET, 'issued_books');
      });
    },
  },
  bus: {
    getLocations: async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'bus_locations'));
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, 'bus_locations');
      }
    },
    subscribeLocations: (callback: (buses: any[]) => void) => {
      return onSnapshot(collection(db, 'bus_locations'), (snapshot) => {
        const buses = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        callback(buses);
      }, (error) => {
        handleFirestoreError(error, OperationType.GET, 'bus_locations');
      });
    },
  },
  notifications: {
    subscribe: (callback: (notifications: any[]) => void) => {
      return onSnapshot(
        query(collection(db, 'notifications'), orderBy('timestamp', 'desc'), limit(10)),
        (snapshot) => {
          const notifications = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          callback(notifications);
        },
        (error) => {
          handleFirestoreError(error, OperationType.GET, 'notifications');
        }
      );
    },
  },
  chat: {
    getContacts: async () => {
      try {
        const uid = auth.currentUser?.uid;
        const q = query(collection(db, 'users'), where('approved', '==', true));
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs
          .map(doc => ({ id: doc.id, ...doc.data() }))
          .filter((u: any) => u.uid !== uid);
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, 'users');
      }
    },
    subscribeMessages: (receiverId: string, callback: (messages: any[]) => void) => {
      const uid = auth.currentUser?.uid;
      const q = query(
        collection(db, 'messages'), 
        orderBy('timestamp', 'asc')
      );
      return onSnapshot(q, (snapshot) => {
        const msgs = snapshot.docs
          .map(doc => ({ id: doc.id, ...doc.data() }))
          .filter((m: any) => 
            (m.senderId === uid && m.receiverId === receiverId) || 
            (m.senderId === receiverId && m.receiverId === uid)
          );
        callback(msgs);
      }, (error) => {
        handleFirestoreError(error, OperationType.GET, 'messages');
      });
    },
    sendMessage: async (receiverId: string, content: string) => {
      try {
        const uid = auth.currentUser?.uid;
        const docRef = doc(collection(db, 'messages'));
        const newMessage = {
          senderId: uid,
          receiverId,
          content,
          timestamp: serverTimestamp(),
        };
        await setDoc(docRef, newMessage);
        return { id: docRef.id, ...newMessage };
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, 'messages');
      }
    },
  },
};
