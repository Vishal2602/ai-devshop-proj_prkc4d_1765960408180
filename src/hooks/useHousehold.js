/**
 * ChoreGenius - useHousehold Hook
 *
 * Manages household state including:
 * - Current household selection
 * - Household CRUD operations
 * - Invite link generation and joining
 * - Household settings management
 * - Multi-household support
 *
 * @module hooks/useHousehold
 */

import { useState, useEffect, useCallback, useMemo } from 'react';
import storage, { STORAGE_KEYS, generateId, getTimestamp } from '../utils/storage.js';

// Default household settings
const DEFAULT_HOUSEHOLD_SETTINGS = {
  assignment_cadence: 'weekly', // daily, weekly, biweekly
  fairness_window_days: 28,
  auto_swap_enabled: false,
  quiet_hours: {
    enabled: false,
    start: '22:00',
    end: '08:00',
  },
  verification_required: false,
  effort_weights: {
    time: 1.0,
    unpleasantness: 1.5,
    physical: 1.0,
    skill: 0.5,
  },
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
};

// Invite code length
const INVITE_CODE_LENGTH = 8;

/**
 * Generates a random alphanumeric invite code
 * @returns {string} Invite code
 */
function generateInviteCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Removed ambiguous chars (0,O,1,I)
  let code = '';
  for (let i = 0; i < INVITE_CODE_LENGTH; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

/**
 * Validates household data before save
 * @param {Object} data - Household data to validate
 * @returns {{ valid: boolean, errors: string[] }}
 */
function validateHousehold(data) {
  const errors = [];

  if (!data.name || typeof data.name !== 'string') {
    errors.push('Household name is required');
  } else if (data.name.trim().length < 1) {
    errors.push('Household name cannot be empty');
  } else if (data.name.length > 50) {
    errors.push('Household name cannot exceed 50 characters');
  }

  if (data.avatar_url && typeof data.avatar_url !== 'string') {
    errors.push('Avatar URL must be a string');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Custom hook for household management
 * @returns {Object} Household state and operations
 */
export function useHousehold() {
  // State
  const [households, setHouseholds] = useState([]);
  const [currentHouseholdId, setCurrentHouseholdId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load initial data
  useEffect(() => {
    try {
      const storedHouseholds = storage.getAll(STORAGE_KEYS.HOUSEHOLDS);
      const storedCurrentId = storage.get(STORAGE_KEYS.CURRENT_HOUSEHOLD_ID, null);

      setHouseholds(storedHouseholds);

      // Validate current household ID exists
      if (storedCurrentId && storedHouseholds.some(h => h.id === storedCurrentId)) {
        setCurrentHouseholdId(storedCurrentId);
      } else if (storedHouseholds.length > 0) {
        // Default to first household if current is invalid
        setCurrentHouseholdId(storedHouseholds[0].id);
        storage.set(STORAGE_KEYS.CURRENT_HOUSEHOLD_ID, storedHouseholds[0].id);
      }

      setLoading(false);
    } catch (err) {
      console.error('[useHousehold] Error loading households:', err);
      setError('Failed to load households');
      setLoading(false);
    }
  }, []);

  // Subscribe to storage changes
  useEffect(() => {
    const unsubscribe = storage.subscribe(STORAGE_KEYS.HOUSEHOLDS, (newValue) => {
      if (Array.isArray(newValue)) {
        setHouseholds(newValue);
      }
    });
    return unsubscribe;
  }, []);

  // Current household derived from state
  const currentHousehold = useMemo(() => {
    if (!currentHouseholdId) return null;
    return households.find(h => h.id === currentHouseholdId) ?? null;
  }, [households, currentHouseholdId]);

  /**
   * Creates a new household
   * @param {Object} data - Household data
   * @param {string} data.name - Household name
   * @param {string} [data.avatar_url] - Optional avatar URL
   * @param {Object} [data.settings] - Optional settings override
   * @returns {{ success: boolean, household?: Object, errors?: string[] }}
   */
  const createHousehold = useCallback((data) => {
    setError(null);

    const validation = validateHousehold(data);
    if (!validation.valid) {
      return { success: false, errors: validation.errors };
    }

    const household = {
      id: generateId(),
      name: data.name.trim(),
      avatar_url: data.avatar_url?.trim() || null,
      settings: {
        ...DEFAULT_HOUSEHOLD_SETTINGS,
        ...data.settings,
      },
      invite_code: generateInviteCode(),
      invite_code_expires_at: null, // No expiry by default
      created_at: getTimestamp(),
      updated_at: getTimestamp(),
    };

    const created = storage.create(STORAGE_KEYS.HOUSEHOLDS, household);

    if (!created) {
      return { success: false, errors: ['Failed to save household'] };
    }

    setHouseholds(prev => [...prev, created]);

    // Auto-select new household if it's the first one
    if (households.length === 0) {
      setCurrentHouseholdId(created.id);
      storage.set(STORAGE_KEYS.CURRENT_HOUSEHOLD_ID, created.id);
    }

    return { success: true, household: created };
  }, [households.length]);

  /**
   * Updates an existing household
   * @param {string} householdId - Household ID to update
   * @param {Object} updates - Fields to update
   * @returns {{ success: boolean, household?: Object, errors?: string[] }}
   */
  const updateHousehold = useCallback((householdId, updates) => {
    setError(null);

    if (!householdId) {
      return { success: false, errors: ['Household ID is required'] };
    }

    // Validate name if being updated
    if (updates.name !== undefined) {
      const validation = validateHousehold({ name: updates.name });
      if (!validation.valid) {
        return { success: false, errors: validation.errors };
      }
      updates.name = updates.name.trim();
    }

    // Merge settings if provided
    const existing = storage.getById(STORAGE_KEYS.HOUSEHOLDS, householdId);
    if (!existing) {
      return { success: false, errors: ['Household not found'] };
    }

    if (updates.settings) {
      updates.settings = {
        ...existing.settings,
        ...updates.settings,
      };
    }

    const updated = storage.update(STORAGE_KEYS.HOUSEHOLDS, householdId, updates);

    if (!updated) {
      return { success: false, errors: ['Failed to update household'] };
    }

    setHouseholds(prev => prev.map(h => h.id === householdId ? updated : h));

    return { success: true, household: updated };
  }, []);

  /**
   * Deletes a household and all associated data
   * WARNING: This is destructive and removes all chores, assignments, etc.
   * @param {string} householdId - Household ID to delete
   * @returns {{ success: boolean, errors?: string[] }}
   */
  const deleteHousehold = useCallback((householdId) => {
    setError(null);

    if (!householdId) {
      return { success: false, errors: ['Household ID is required'] };
    }

    // Delete the household
    const deleted = storage.delete(STORAGE_KEYS.HOUSEHOLDS, householdId);

    if (!deleted) {
      return { success: false, errors: ['Failed to delete household'] };
    }

    // Clean up related data
    storage.deleteWhere(STORAGE_KEYS.MEMBERS, m => m.household_id === householdId);
    storage.deleteWhere(STORAGE_KEYS.CHORES, c => c.household_id === householdId);
    storage.deleteWhere(STORAGE_KEYS.CHORE_INSTANCES, i => i.household_id === householdId);
    storage.deleteWhere(STORAGE_KEYS.ASSIGNMENTS, a => a.household_id === householdId);
    storage.deleteWhere(STORAGE_KEYS.COMPLETIONS, c => c.household_id === householdId);
    storage.deleteWhere(STORAGE_KEYS.FAIRNESS_LEDGER, e => e.household_id === householdId);
    storage.deleteWhere(STORAGE_KEYS.SWAP_REQUESTS, s => s.household_id === householdId);

    setHouseholds(prev => prev.filter(h => h.id !== householdId));

    // Switch to another household if we deleted the current one
    if (currentHouseholdId === householdId) {
      const remaining = households.filter(h => h.id !== householdId);
      const newCurrentId = remaining.length > 0 ? remaining[0].id : null;
      setCurrentHouseholdId(newCurrentId);
      storage.set(STORAGE_KEYS.CURRENT_HOUSEHOLD_ID, newCurrentId);
    }

    return { success: true };
  }, [currentHouseholdId, households]);

  /**
   * Switches to a different household
   * @param {string} householdId - Household ID to switch to
   * @returns {{ success: boolean, errors?: string[] }}
   */
  const switchHousehold = useCallback((householdId) => {
    setError(null);

    if (!householdId) {
      return { success: false, errors: ['Household ID is required'] };
    }

    const exists = households.some(h => h.id === householdId);
    if (!exists) {
      return { success: false, errors: ['Household not found'] };
    }

    setCurrentHouseholdId(householdId);
    storage.set(STORAGE_KEYS.CURRENT_HOUSEHOLD_ID, householdId);

    return { success: true };
  }, [households]);

  /**
   * Generates a new invite code for a household
   * @param {string} householdId - Household ID
   * @param {Object} [options] - Options
   * @param {number} [options.expiresInDays] - Days until code expires (null = never)
   * @returns {{ success: boolean, inviteCode?: string, errors?: string[] }}
   */
  const generateInviteLink = useCallback((householdId, options = {}) => {
    setError(null);

    if (!householdId) {
      return { success: false, errors: ['Household ID is required'] };
    }

    const newCode = generateInviteCode();
    let expiresAt = null;

    if (options.expiresInDays) {
      const expiry = new Date();
      expiry.setDate(expiry.getDate() + options.expiresInDays);
      expiresAt = expiry.toISOString();
    }

    const updated = storage.update(STORAGE_KEYS.HOUSEHOLDS, householdId, {
      invite_code: newCode,
      invite_code_expires_at: expiresAt,
    });

    if (!updated) {
      return { success: false, errors: ['Failed to generate invite code'] };
    }

    setHouseholds(prev => prev.map(h => h.id === householdId ? updated : h));

    return { success: true, inviteCode: newCode };
  }, []);

  /**
   * Joins a household using an invite code
   * @param {string} inviteCode - The invite code
   * @param {string} userId - The user ID joining
   * @param {string} displayName - Display name for the member
   * @returns {{ success: boolean, household?: Object, errors?: string[] }}
   */
  const joinHousehold = useCallback((inviteCode, userId, displayName) => {
    setError(null);

    if (!inviteCode || !userId || !displayName) {
      return { success: false, errors: ['Invite code, user ID, and display name are required'] };
    }

    const normalizedCode = inviteCode.toUpperCase().trim();

    // Find household with this invite code
    const household = households.find(h => h.invite_code === normalizedCode);

    if (!household) {
      return { success: false, errors: ['Invalid invite code'] };
    }

    // Check if code has expired
    if (household.invite_code_expires_at) {
      const expiry = new Date(household.invite_code_expires_at);
      if (expiry < new Date()) {
        return { success: false, errors: ['Invite code has expired'] };
      }
    }

    // Check if user is already a member
    const existingMember = storage.getWhere(STORAGE_KEYS.MEMBERS, m =>
      m.household_id === household.id && m.user_id === userId
    );

    if (existingMember.length > 0) {
      return { success: false, errors: ['You are already a member of this household'] };
    }

    // Create member record
    const member = storage.create(STORAGE_KEYS.MEMBERS, {
      household_id: household.id,
      user_id: userId,
      role: 'member', // First user should be admin, handled elsewhere
      display_name: displayName.trim(),
      capacity: 1.0,
      preferences: [],
      exclusions: [],
      quiet_hours: null,
    });

    if (!member) {
      return { success: false, errors: ['Failed to join household'] };
    }

    // Switch to the joined household
    setCurrentHouseholdId(household.id);
    storage.set(STORAGE_KEYS.CURRENT_HOUSEHOLD_ID, household.id);

    return { success: true, household };
  }, [households]);

  /**
   * Gets the invite link/code for a household
   * @param {string} householdId - Household ID
   * @returns {{ code: string, expired: boolean, expiresAt: string|null }|null}
   */
  const getInviteInfo = useCallback((householdId) => {
    const household = households.find(h => h.id === householdId);
    if (!household) return null;

    let expired = false;
    if (household.invite_code_expires_at) {
      expired = new Date(household.invite_code_expires_at) < new Date();
    }

    return {
      code: household.invite_code,
      expired,
      expiresAt: household.invite_code_expires_at,
    };
  }, [households]);

  /**
   * Updates household settings
   * @param {string} householdId - Household ID
   * @param {Object} settings - Settings to update
   * @returns {{ success: boolean, errors?: string[] }}
   */
  const updateSettings = useCallback((householdId, settings) => {
    return updateHousehold(householdId, { settings });
  }, [updateHousehold]);

  /**
   * Resets fairness window for a household
   * @param {string} householdId - Household ID
   * @returns {{ success: boolean, errors?: string[] }}
   */
  const resetFairnessWindow = useCallback((householdId) => {
    setError(null);

    if (!householdId) {
      return { success: false, errors: ['Household ID is required'] };
    }

    // Add adjustment entry to ledger explaining reset
    storage.create(STORAGE_KEYS.FAIRNESS_LEDGER, {
      household_id: householdId,
      member_id: null, // Applies to all
      completion_id: null,
      points: 0,
      reason: 'fairness_window_reset',
    });

    // Delete old ledger entries for this household
    const household = households.find(h => h.id === householdId);
    if (!household) {
      return { success: false, errors: ['Household not found'] };
    }

    storage.deleteWhere(STORAGE_KEYS.FAIRNESS_LEDGER, entry =>
      entry.household_id === householdId && entry.reason !== 'fairness_window_reset'
    );

    return { success: true };
  }, [households]);

  return {
    // State
    households,
    currentHousehold,
    currentHouseholdId,
    loading,
    error,

    // Operations
    createHousehold,
    updateHousehold,
    deleteHousehold,
    switchHousehold,
    generateInviteLink,
    joinHousehold,
    getInviteInfo,
    updateSettings,
    resetFairnessWindow,

    // Convenience getters
    hasHouseholds: households.length > 0,
    householdCount: households.length,
  };
}

export default useHousehold;
