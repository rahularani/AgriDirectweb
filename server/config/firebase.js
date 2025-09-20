const admin = require('firebase-admin');

// Firebase service account configuration
const serviceAccount = {
  type: "service_account",
  project_id: "agridirect-c8532",
  private_key_id: "626b1eb68de3e394d3650c31d3546809c4fb36b9",
  private_key: "-----BEGIN PRIVATE KEY-----\nMIIEvAIBADANBgkqhkiG9w0BAQEFAASCBKYwggSiAgEAAoIBAQCmSFOVIQx2VrPO\n6WnFTzUO/qbzfJwsyL/sHOlThsXBFSgnk3HefUjLvrym3Ja2a/YdCat6PURewYm1\nMUyxZOsn2NkWPmfpK5m9J2TF8ZgcOxwHOtrIuahGAlGpFwukUcADM/h5xvYZ0a9H\nneIYpzghO76TTSUjz40RiXiWKgTS4MdIC9GMNOqzq3h4RmwaVhRvuYcSKRitgB34\nbfFvxM2qaB5Y/uAgzi26vB6aWC6esmrn4fOVUJyL3aks4rWLL6MGrorIqYZTf5sc\n38DRcoUQ6GmAs/3ZEcgOwCHSDkT1mk1iY0/s+N9GMP4rtGN1ceX98VtFt7thaJ4a\nc1mNoqcPAgMBAAECggEAInZB8FnZmdsNR/hDJhPs5K8tTbBJM9TlRduWFewMJyCp\n4k3iHyDrCeL9eT2ldKg6aTk8U0jIVzUYQ7e0c919CRSdpUkIwx/4rGWyMn4ILu2n\nOO5fMpObxuqrHva6QHN67o8CU8bC8YXuJFMZ7U8WyHh33lJyPJJC49wQZFrQBh4f\nRy8KsWVu0pofOJ4zDa1Mfp59W0esaRhRf4BXv+kycD91kUK8R7qyO5iN9YpqF6IY\n08K6Jc6d/85LNEg+omHF+hgxeOPUmIF+a91ISTrD60VC1t5NNJYllnjkv7VwDXed\nqvRlSZteUocrAzkKCweJhcqNDtQXlqSB4vPtP4DQuQKBgQDW+vmBj17ENlFaG2zE\nYKVJITUlzNM8Udu1cCw/wdVFMF0NIG9tCwRQvaWbTK1hga4sHU5UuKM4FEmR9nHq\nnjFpLr1+Uf3EfkHm352rQTjh0M45c2n40l9jRgJAED6QW4eyubeM4QVQgAM6AbE0\ndTVZMfS1/Z3ddaXjqVplA1QblwKBgQDGAqK3kRmosusgmd8UgfXjDAqRNID2SZdV\n7GhFTzBafTr9wadFuoTCMOUj3ag+rgS3m7hUDfWS3MRGW+Rg1rA+9Cm2mdXOjIPi\nmRvlUn9ozYEfb2YLfjkMYsQimddTEP1U9VyDB7eV3OP595f470zfBgSQhejWAB1M\n/lPSjxyfSQKBgCzAxG4nNXgtQpQ6f1MGN4JYymKbGCJHfDByMJP5OveTUNups+iE\nUZqpUC9bMADLaUG/vA3A/iFvf71GC4Lm+axG0aXZVbWw/vEb/gunoTrJKBUnpJjq\n2nalHVTOzOdqVn5rUP2f3mZar9FEhuo/uCJgVuwH5vQySJ1zJOFAZyLzAoGAImqM\n27klq5PFmHoGMytPkLIkGA73J1etLSsVCI72CZRgr4B8UXtU3effu/cn6hUXDs7L\nIBj5CRjEKLKKJGbMZXTM10cvyWHU/oq8NYS8TnwBqHQVWYQL6GI2UwlIStDWJ3Eq\nLkAmIa8uFOF7EbKOOulx26jaym9kqGBAM4XaZLkCgYBBy1iW5qCAdhlzbrpbBMW2\n6Gh0pgn0T/b9/VryBmvmquLpAEBTYgoUoGDhkrirPAk5Kunekv0g8BAy7/layE9n\nj9JQHlz4YDmfxxH2Z4Us3xP28pgURhJ0x9hrrolKiIVNCllm58NM/VDEepSOHwHm\ndEkxs1zULFO1KcRe68PLag==\n-----END PRIVATE KEY-----\n",
  client_email: "firebase-adminsdk-fbsvc@agridirect-c8532.iam.gserviceaccount.com",
  client_id: "104267557559213254497",
  auth_uri: "https://accounts.google.com/o/oauth2/auth",
  token_uri: "https://oauth2.googleapis.com/token",
  auth_provider_x509_cert_url: "https://www.googleapis.com/oauth2/v1/certs",
  client_x509_cert_url: "https://www.googleapis.com/robot/v1/metadata/x509/firebase-adminsdk-fbsvc%40agridirect-c8532.iam.gserviceaccount.com",
  universe_domain: "googleapis.com"
};

// Initialize Firebase Admin SDK with error handling
let db, auth;

try {
  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      databaseURL: "https://agridirect-c8532-default-rtdb.firebaseio.com"
    });
  }
  
  db = admin.firestore();
  auth = admin.auth();
  console.log('✅ Firebase Admin SDK initialized successfully');
} catch (error) {
  console.warn('⚠️  Firebase initialization failed, using demo mode:', error.message);
  // Create mock objects for demo mode
  db = {
    collection: () => ({
      add: () => Promise.resolve({ id: 'demo-doc-' + Date.now() }),
      doc: () => ({
        get: () => Promise.resolve({ exists: false }),
        set: () => Promise.resolve(),
        update: () => Promise.resolve(),
        delete: () => Promise.resolve()
      }),
      where: () => ({
        orderBy: () => ({
          limit: () => ({
            offset: () => ({
              get: () => Promise.resolve({ size: 0, docs: [], forEach: () => {} })
            })
          })
        })
      })
    })
  };
  
  auth = {
    createUser: () => Promise.reject(new Error('Firebase not available - use demo mode')),
    getUserByEmail: () => Promise.reject(new Error('Firebase not available - use demo mode')),
    createCustomToken: () => Promise.reject(new Error('Firebase not available - use demo mode')),
    verifyIdToken: () => Promise.reject(new Error('Firebase not available - use demo mode')),
    setCustomUserClaims: () => Promise.reject(new Error('Firebase not available - use demo mode'))
  };
}

module.exports = { admin, db, auth };
