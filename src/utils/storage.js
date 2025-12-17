/**
 * ChoreGenius - localStorage Wrapper with CRUD Operations
 *
 * Provides a type-safe, defensive localStorage abstraction with:
 * - Automatic JSON serialization/deserialization
 * - Schema validation
 * - Data integrity checks
 * - Migration support
 * - Offline queue management
 * - Corruption recovery
 *
 * @module storage
 */

// Storage keys - centralized to prevent typos and collisions
export const STORAGE_KEYS = {
  // Core entities
  HOUSEHOLDS: 'choregenius_households',
  MEMBERS: 'choregenius_members',
  CHORES: 'choregenius_chores',
  CHORE_INSTANCES: 'choregenius_chore_instances',
  ASSIGNMENTS: 'choregenius_assignments',
  COMPLETIONS: 'choregenius_completions',
  FAIRNESS_LEDGER: 'choregenius_fairness_ledger',
  SWAP_REQUESTS: 'choregenius_swap_requests',

  // User preferences
  CURRENT_HOUSEHOLD_ID: 'choregenius_current_household_id',
  CURRENT_USER_ID: 'choregenius_current_user_id',
  USER_PREFERENCES: 'choregenius_user_preferences',
  NOTIFICATION_SETTINGS: 'choregenius_notification_settings',

  // Offline support
  OFFLINE_QUEUE: 'choregenius_offline_queue',
  LAST_SYNC: 'choregenius_last_sync',

  // Metadata
  SCHEMA_VERSION: 'choregenius_schema_version',
};

// Current schema version - increment when data structure changes
const CURRENT_SCHEMA_VERSION = 1;

/**
 * Generates a UUID v4
 * Uses crypto.randomUUID if available, falls back to manual generation
 * @returns {string} A valid UUID v4 string
 */
export function generateId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  // Fallback for older browsers
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

/**
 * Validates that a value is a valid UUID format
 * @param {string} id - The ID to validate
 * @returns {boolean} True if valid UUID format
 */
export function isValidId(id) {
  if (typeof id !== 'string') return false;
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(id);
}

/**
 * Gets the current timestamp in ISO format
 * @returns {string} ISO timestamp
 */
export function getTimestamp() {
  return new Date().toISOString();
}

/**
 * Safely parses JSON with error handling
 * @param {string} jsonString - The JSON string to parse
 * @param {*} fallback - Value to return if parsing fails
 * @returns {*} Parsed value or fallback
 */
function safeJsonParse(jsonString, fallback = null) {
  if (jsonString === null || jsonString === undefined) {
    return fallback;
  }
  try {
    return JSON.parse(jsonString);
  } catch (error) {
    console.error('[Storage] JSON parse error:', error);
    return fallback;
  }
}

/**
 * Safely stringifies JSON with error handling
 * @param {*} value - The value to stringify
 * @returns {string|null} JSON string or null if serialization fails
 */
function safeJsonStringify(value) {
  try {
    return JSON.stringify(value);
  } catch (error) {
    console.error('[Storage] JSON stringify error:', error);
    return null;
  }
}

/**
 * Checks if localStorage is available
 * @returns {boolean} True if localStorage is available
 */
export function isStorageAvailable() {
  try {
    const test = '__storage_test__';
    localStorage.setItem(test, test);
    localStorage.removeItem(test);
    return true;
  } catch (e) {
    return false;
  }
}

/**
 * Storage class providing CRUD operations for localStorage
 * Implements defensive programming practices throughout
 */
class Storage {
  constructor() {
    this._available = isStorageAvailable();
    this._listeners = new Map();

    if (!this._available) {
      console.warn('[Storage] localStorage is not available. Using in-memory fallback.');
      this._memoryStore = new Map();
    }

    // Initialize schema version and run migrations if needed
    this._initializeSchema();
  }

  /**
   * Initializes schema version and runs migrations
   * @private
   */
  _initializeSchema() {
    const storedVersion = this.getRaw(STORAGE_KEYS.SCHEMA_VERSION);
    const version = storedVersion ? parseInt(storedVersion, 10) : 0;

    if (version < CURRENT_SCHEMA_VERSION) {
      this._runMigrations(version);
      this.setRaw(STORAGE_KEYS.SCHEMA_VERSION, CURRENT_SCHEMA_VERSION.toString());
    }
  }

  /**
   * Runs necessary migrations from oldVersion to current
   * @param {number} oldVersion - The version to migrate from
   * @private
   */
  _runMigrations(oldVersion) {
    console.log(`[Storage] Migrating from version ${oldVersion} to ${CURRENT_SCHEMA_VERSION}`);
    // Future migrations go here
    // if (oldVersion < 2) { ... }
  }

  /**
   * Gets a raw string value from storage
   * @param {string} key - Storage key
   * @returns {string|null} The stored value or null
   */
  getRaw(key) {
    if (!this._available) {
      return this._memoryStore.get(key) ?? null;
    }
    try {
      return localStorage.getItem(key);
    } catch (error) {
      console.error('[Storage] Error reading from localStorage:', error);
      return null;
    }
  }

  /**
   * Sets a raw string value in storage
   * @param {string} key - Storage key
   * @param {string} value - Value to store
   * @returns {boolean} True if successful
   */
  setRaw(key, value) {
    if (!this._available) {
      this._memoryStore.set(key, value);
      return true;
    }
    try {
      localStorage.setItem(key, value);
      return true;
    } catch (error) {
      console.error('[Storage] Error writing to localStorage:', error);
      // Handle quota exceeded
      if (error.name === 'QuotaExceededError') {
        this._handleQuotaExceeded();
      }
      return false;
    }
  }

  /**
   * Handles storage quota exceeded by cleaning up old data
   * @private
   */
  _handleQuotaExceeded() {
    console.warn('[Storage] Storage quota exceeded. Attempting cleanup...');
    // Remove old completions (keep last 100)
    const completions = this.get(STORAGE_KEYS.COMPLETIONS, []);
    if (completions.length > 100) {
      const sorted = [...completions].sort((a, b) =>
        new Date(b.completed_at) - new Date(a.completed_at)
      );
      this.set(STORAGE_KEYS.COMPLETIONS, sorted.slice(0, 100));
    }
    // Remove old ledger entries (keep last 90 days)
    const ledger = this.get(STORAGE_KEYS.FAIRNESS_LEDGER, []);
    const cutoff = Date.now() - (90 * 24 * 60 * 60 * 1000);
    const recentLedger = ledger.filter(e => new Date(e.created_at).getTime() > cutoff);
    this.set(STORAGE_KEYS.FAIRNESS_LEDGER, recentLedger);
  }

  /**
   * Gets a parsed JSON value from storage
   * @param {string} key - Storage key
   * @param {*} defaultValue - Default value if key doesn't exist
   * @returns {*} The parsed value or default
   */
  get(key, defaultValue = null) {
    const raw = this.getRaw(key);
    if (raw === null) return defaultValue;
    const parsed = safeJsonParse(raw, defaultValue);
    return parsed ?? defaultValue;
  }

  /**
   * Sets a JSON value in storage
   * @param {string} key - Storage key
   * @param {*} value - Value to store (will be JSON stringified)
   * @returns {boolean} True if successful
   */
  set(key, value) {
    const json = safeJsonStringify(value);
    if (json === null) return false;
    const success = this.setRaw(key, json);
    if (success) {
      this._notifyListeners(key, value);
    }
    return success;
  }

  /**
   * Removes a key from storage
   * @param {string} key - Storage key to remove
   * @returns {boolean} True if successful
   */
  remove(key) {
    if (!this._available) {
      this._memoryStore.delete(key);
      this._notifyListeners(key, null);
      return true;
    }
    try {
      localStorage.removeItem(key);
      this._notifyListeners(key, null);
      return true;
    } catch (error) {
      console.error('[Storage] Error removing from localStorage:', error);
      return false;
    }
  }

  /**
   * Clears all ChoreGenius data from storage
   * WARNING: This is destructive and cannot be undone
   * @returns {boolean} True if successful
   */
  clearAll() {
    const keys = Object.values(STORAGE_KEYS);
    let success = true;
    for (const key of keys) {
      if (!this.remove(key)) {
        success = false;
      }
    }
    return success;
  }

  // ============================================
  // Collection CRUD Operations
  // ============================================

  /**
   * Gets all items from a collection
   * @param {string} collectionKey - Storage key for the collection
   * @returns {Array} Array of items
   */
  getAll(collectionKey) {
    const items = this.get(collectionKey, []);
    if (!Array.isArray(items)) {
      console.warn(`[Storage] Collection ${collectionKey} is not an array. Returning empty array.`);
      return [];
    }
    return items;
  }

  /**
   * Gets a single item by ID from a collection
   * @param {string} collectionKey - Storage key for the collection
   * @param {string} id - Item ID to find
   * @returns {Object|null} The item or null if not found
   */
  getById(collectionKey, id) {
    if (!isValidId(id)) {
      console.warn(`[Storage] Invalid ID format: ${id}`);
      return null;
    }
    const items = this.getAll(collectionKey);
    return items.find(item => item.id === id) ?? null;
  }

  /**
   * Gets items matching a filter predicate
   * @param {string} collectionKey - Storage key for the collection
   * @param {Function} predicate - Filter function (item) => boolean
   * @returns {Array} Matching items
   */
  getWhere(collectionKey, predicate) {
    if (typeof predicate !== 'function') {
      console.error('[Storage] getWhere requires a function predicate');
      return [];
    }
    const items = this.getAll(collectionKey);
    return items.filter(predicate);
  }

  /**
   * Creates a new item in a collection
   * Automatically adds id, created_at, and updated_at fields
   * @param {string} collectionKey - Storage key for the collection
   * @param {Object} data - Item data (id will be generated if not provided)
   * @returns {Object|null} The created item or null if failed
   */
  create(collectionKey, data) {
    if (!data || typeof data !== 'object') {
      console.error('[Storage] create requires an object');
      return null;
    }

    const timestamp = getTimestamp();
    const item = {
      ...data,
      id: data.id && isValidId(data.id) ? data.id : generateId(),
      created_at: data.created_at ?? timestamp,
      updated_at: timestamp,
    };

    const items = this.getAll(collectionKey);

    // Check for duplicate ID
    if (items.some(existing => existing.id === item.id)) {
      console.error(`[Storage] Duplicate ID ${item.id} in collection ${collectionKey}`);
      return null;
    }

    items.push(item);

    if (this.set(collectionKey, items)) {
      return item;
    }
    return null;
  }

  /**
   * Creates multiple items in a collection atomically
   * @param {string} collectionKey - Storage key for the collection
   * @param {Array<Object>} dataArray - Array of item data
   * @returns {Array|null} Array of created items or null if failed
   */
  createMany(collectionKey, dataArray) {
    if (!Array.isArray(dataArray)) {
      console.error('[Storage] createMany requires an array');
      return null;
    }

    const timestamp = getTimestamp();
    const items = this.getAll(collectionKey);
    const existingIds = new Set(items.map(item => item.id));
    const created = [];

    for (const data of dataArray) {
      if (!data || typeof data !== 'object') continue;

      const item = {
        ...data,
        id: data.id && isValidId(data.id) ? data.id : generateId(),
        created_at: data.created_at ?? timestamp,
        updated_at: timestamp,
      };

      if (existingIds.has(item.id)) {
        console.warn(`[Storage] Skipping duplicate ID ${item.id}`);
        continue;
      }

      existingIds.add(item.id);
      items.push(item);
      created.push(item);
    }

    if (this.set(collectionKey, items)) {
      return created;
    }
    return null;
  }

  /**
   * Updates an existing item in a collection
   * @param {string} collectionKey - Storage key for the collection
   * @param {string} id - Item ID to update
   * @param {Object} updates - Fields to update
   * @returns {Object|null} The updated item or null if not found/failed
   */
  update(collectionKey, id, updates) {
    if (!isValidId(id)) {
      console.warn(`[Storage] Invalid ID format: ${id}`);
      return null;
    }
    if (!updates || typeof updates !== 'object') {
      console.error('[Storage] update requires an object');
      return null;
    }

    const items = this.getAll(collectionKey);
    const index = items.findIndex(item => item.id === id);

    if (index === -1) {
      console.warn(`[Storage] Item ${id} not found in ${collectionKey}`);
      return null;
    }

    const updated = {
      ...items[index],
      ...updates,
      id, // Prevent ID from being changed
      created_at: items[index].created_at, // Preserve original created_at
      updated_at: getTimestamp(),
    };

    items[index] = updated;

    if (this.set(collectionKey, items)) {
      return updated;
    }
    return null;
  }

  /**
   * Upserts an item (update if exists, create if not)
   * @param {string} collectionKey - Storage key for the collection
   * @param {Object} data - Item data (must include id)
   * @returns {Object|null} The upserted item or null if failed
   */
  upsert(collectionKey, data) {
    if (!data || !data.id) {
      console.error('[Storage] upsert requires data with id');
      return null;
    }

    const existing = this.getById(collectionKey, data.id);
    if (existing) {
      return this.update(collectionKey, data.id, data);
    }
    return this.create(collectionKey, data);
  }

  /**
   * Deletes an item from a collection
   * @param {string} collectionKey - Storage key for the collection
   * @param {string} id - Item ID to delete
   * @returns {boolean} True if deleted, false if not found/failed
   */
  delete(collectionKey, id) {
    if (!isValidId(id)) {
      console.warn(`[Storage] Invalid ID format: ${id}`);
      return false;
    }

    const items = this.getAll(collectionKey);
    const index = items.findIndex(item => item.id === id);

    if (index === -1) {
      console.warn(`[Storage] Item ${id} not found in ${collectionKey}`);
      return false;
    }

    items.splice(index, 1);
    return this.set(collectionKey, items);
  }

  /**
   * Deletes multiple items from a collection
   * @param {string} collectionKey - Storage key for the collection
   * @param {Array<string>} ids - Array of item IDs to delete
   * @returns {number} Number of items deleted
   */
  deleteMany(collectionKey, ids) {
    if (!Array.isArray(ids)) {
      console.error('[Storage] deleteMany requires an array of ids');
      return 0;
    }

    const idSet = new Set(ids.filter(isValidId));
    const items = this.getAll(collectionKey);
    const remaining = items.filter(item => !idSet.has(item.id));
    const deletedCount = items.length - remaining.length;

    if (deletedCount > 0) {
      this.set(collectionKey, remaining);
    }
    return deletedCount;
  }

  /**
   * Deletes items matching a predicate
   * @param {string} collectionKey - Storage key for the collection
   * @param {Function} predicate - Filter function (item) => boolean (true = delete)
   * @returns {number} Number of items deleted
   */
  deleteWhere(collectionKey, predicate) {
    if (typeof predicate !== 'function') {
      console.error('[Storage] deleteWhere requires a function predicate');
      return 0;
    }

    const items = this.getAll(collectionKey);
    const remaining = items.filter(item => !predicate(item));
    const deletedCount = items.length - remaining.length;

    if (deletedCount > 0) {
      this.set(collectionKey, remaining);
    }
    return deletedCount;
  }

  // ============================================
  // Change Listeners
  // ============================================

  /**
   * Subscribes to changes for a storage key
   * @param {string} key - Storage key to listen to
   * @param {Function} callback - Function called with (newValue, key)
   * @returns {Function} Unsubscribe function
   */
  subscribe(key, callback) {
    if (typeof callback !== 'function') {
      console.error('[Storage] subscribe requires a function callback');
      return () => {};
    }

    if (!this._listeners.has(key)) {
      this._listeners.set(key, new Set());
    }
    this._listeners.get(key).add(callback);

    return () => {
      const listeners = this._listeners.get(key);
      if (listeners) {
        listeners.delete(callback);
      }
    };
  }

  /**
   * Notifies listeners of a value change
   * @param {string} key - The key that changed
   * @param {*} value - The new value
   * @private
   */
  _notifyListeners(key, value) {
    const listeners = this._listeners.get(key);
    if (listeners) {
      for (const callback of listeners) {
        try {
          callback(value, key);
        } catch (error) {
          console.error('[Storage] Listener error:', error);
        }
      }
    }
  }

  // ============================================
  // Offline Queue Management
  // ============================================

  /**
   * Adds an operation to the offline queue
   * @param {Object} operation - The operation to queue
   * @param {string} operation.type - Operation type (create, update, delete)
   * @param {string} operation.collection - Collection key
   * @param {Object} operation.data - Operation data
   * @returns {Object|null} The queued operation with id and timestamp
   */
  queueOfflineOperation(operation) {
    if (!operation || !operation.type || !operation.collection) {
      console.error('[Storage] Invalid offline operation');
      return null;
    }

    const queuedOp = {
      id: generateId(),
      ...operation,
      queued_at: getTimestamp(),
      status: 'pending',
    };

    const queue = this.get(STORAGE_KEYS.OFFLINE_QUEUE, []);
    queue.push(queuedOp);

    if (this.set(STORAGE_KEYS.OFFLINE_QUEUE, queue)) {
      return queuedOp;
    }
    return null;
  }

  /**
   * Gets all pending offline operations
   * @returns {Array} Pending operations
   */
  getOfflineQueue() {
    return this.get(STORAGE_KEYS.OFFLINE_QUEUE, [])
      .filter(op => op.status === 'pending');
  }

  /**
   * Marks an offline operation as synced
   * @param {string} operationId - The operation ID
   * @returns {boolean} True if successful
   */
  markOfflineOperationSynced(operationId) {
    const queue = this.get(STORAGE_KEYS.OFFLINE_QUEUE, []);
    const index = queue.findIndex(op => op.id === operationId);

    if (index === -1) return false;

    queue[index].status = 'synced';
    queue[index].synced_at = getTimestamp();

    return this.set(STORAGE_KEYS.OFFLINE_QUEUE, queue);
  }

  /**
   * Clears synced operations from the queue
   * @returns {number} Number of operations cleared
   */
  clearSyncedOperations() {
    const queue = this.get(STORAGE_KEYS.OFFLINE_QUEUE, []);
    const pending = queue.filter(op => op.status === 'pending');
    const cleared = queue.length - pending.length;

    if (cleared > 0) {
      this.set(STORAGE_KEYS.OFFLINE_QUEUE, pending);
    }
    return cleared;
  }

  // ============================================
  // Data Export/Import for GDPR compliance
  // ============================================

  /**
   * Exports all user data for GDPR compliance
   * @returns {Object} All stored data
   */
  exportAllData() {
    const data = {};
    for (const [name, key] of Object.entries(STORAGE_KEYS)) {
      data[name] = this.get(key);
    }
    data._exported_at = getTimestamp();
    data._schema_version = CURRENT_SCHEMA_VERSION;
    return data;
  }

  /**
   * Imports data (for restore purposes)
   * WARNING: This will overwrite existing data
   * @param {Object} data - Data to import
   * @param {Object} options - Import options
   * @param {boolean} options.merge - Whether to merge with existing (default: false)
   * @returns {boolean} True if successful
   */
  importData(data, options = {}) {
    if (!data || typeof data !== 'object') {
      console.error('[Storage] importData requires an object');
      return false;
    }

    const { merge = false } = options;

    try {
      for (const [name, key] of Object.entries(STORAGE_KEYS)) {
        if (data[name] !== undefined) {
          if (merge && Array.isArray(data[name])) {
            const existing = this.getAll(key);
            const existingIds = new Set(existing.map(item => item.id));
            const newItems = data[name].filter(item => !existingIds.has(item.id));
            this.set(key, [...existing, ...newItems]);
          } else {
            this.set(key, data[name]);
          }
        }
      }
      return true;
    } catch (error) {
      console.error('[Storage] Import error:', error);
      return false;
    }
  }

  /**
   * Gets storage usage statistics
   * @returns {Object} Storage statistics
   */
  getStorageStats() {
    let totalSize = 0;
    const breakdown = {};

    for (const [name, key] of Object.entries(STORAGE_KEYS)) {
      const raw = this.getRaw(key);
      const size = raw ? new Blob([raw]).size : 0;
      breakdown[name] = {
        key,
        size,
        count: Array.isArray(this.get(key)) ? this.get(key).length : null,
      };
      totalSize += size;
    }

    return {
      totalBytes: totalSize,
      totalKB: Math.round(totalSize / 1024 * 100) / 100,
      breakdown,
      quotaEstimate: this._available ? '~5MB typical' : 'N/A (memory store)',
    };
  }
}

// Export singleton instance
export const storage = new Storage();

// Export class for testing purposes
export { Storage };

// Default export for convenience
export default storage;
