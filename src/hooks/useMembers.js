/**
 * ChoreGenius - useMembers Hook
 *
 * Manages household member state including:
 * - Member CRUD operations
 * - Role management (admin/member)
 * - Capacity settings
 * - Preferences and exclusions
 * - Current user context
 *
 * @module hooks/useMembers
 */

import { useState, useEffect, useCallback, useMemo } from 'react';
import storage, { STORAGE_KEYS, generateId, getTimestamp, isValidId } from '../utils/storage.js';

// Valid member roles
export const MEMBER_ROLES = {
  ADMIN: 'admin',
  MEMBER: 'member',
};

// Default member preferences
const DEFAULT_MEMBER = {
  role: MEMBER_ROLES.MEMBER,
  capacity: 1.0, // 0.0 to 1.0, affects assignment load
  preferences: [], // Preferred chore categories
  exclusions: [], // Chore IDs member cannot do
  quiet_hours: null, // Override household quiet hours
  travel_dates: [], // Array of { start, end } date ranges
  avatar_url: null,
};

/**
 * Validates member data before save
 * @param {Object} data - Member data to validate
 * @returns {{ valid: boolean, errors: string[] }}
 */
function validateMember(data) {
  const errors = [];

  if (!data.display_name || typeof data.display_name !== 'string') {
    errors.push('Display name is required');
  } else if (data.display_name.trim().length < 1) {
    errors.push('Display name cannot be empty');
  } else if (data.display_name.length > 30) {
    errors.push('Display name cannot exceed 30 characters');
  }

  if (data.capacity !== undefined) {
    if (typeof data.capacity !== 'number') {
      errors.push('Capacity must be a number');
    } else if (data.capacity < 0 || data.capacity > 1) {
      errors.push('Capacity must be between 0 and 1');
    }
  }

  if (data.role && !Object.values(MEMBER_ROLES).includes(data.role)) {
    errors.push('Invalid role');
  }

  if (data.preferences && !Array.isArray(data.preferences)) {
    errors.push('Preferences must be an array');
  }

  if (data.exclusions && !Array.isArray(data.exclusions)) {
    errors.push('Exclusions must be an array');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Custom hook for member management
 * @param {string|null} householdId - Current household ID
 * @returns {Object} Member state and operations
 */
export function useMembers(householdId) {
  // State
  const [members, setMembers] = useState([]);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load initial data
  useEffect(() => {
    if (!householdId) {
      setMembers([]);
      setLoading(false);
      return;
    }

    try {
      const storedMembers = storage.getWhere(
        STORAGE_KEYS.MEMBERS,
        m => m.household_id === householdId
      );
      const storedUserId = storage.get(STORAGE_KEYS.CURRENT_USER_ID, null);

      setMembers(storedMembers);
      setCurrentUserId(storedUserId);
      setLoading(false);
    } catch (err) {
      console.error('[useMembers] Error loading members:', err);
      setError('Failed to load members');
      setLoading(false);
    }
  }, [householdId]);

  // Subscribe to storage changes
  useEffect(() => {
    const unsubscribe = storage.subscribe(STORAGE_KEYS.MEMBERS, (newValue) => {
      if (Array.isArray(newValue) && householdId) {
        const filtered = newValue.filter(m => m.household_id === householdId);
        setMembers(filtered);
      }
    });
    return unsubscribe;
  }, [householdId]);

  // Current member derived from state
  const currentMember = useMemo(() => {
    if (!currentUserId) return null;
    return members.find(m => m.user_id === currentUserId) ?? null;
  }, [members, currentUserId]);

  // Check if current user is admin
  const isCurrentUserAdmin = useMemo(() => {
    return currentMember?.role === MEMBER_ROLES.ADMIN;
  }, [currentMember]);

  // Get admins
  const admins = useMemo(() => {
    return members.filter(m => m.role === MEMBER_ROLES.ADMIN);
  }, [members]);

  /**
   * Sets the current user ID (for auth context)
   * @param {string} userId - User ID
   */
  const setCurrentUser = useCallback((userId) => {
    setCurrentUserId(userId);
    storage.set(STORAGE_KEYS.CURRENT_USER_ID, userId);
  }, []);

  /**
   * Adds a new member to the household
   * @param {Object} data - Member data
   * @param {string} data.user_id - User ID from auth
   * @param {string} data.display_name - Display name
   * @param {string} [data.role] - Role (admin or member)
   * @param {number} [data.capacity] - Capacity (0-1)
   * @returns {{ success: boolean, member?: Object, errors?: string[] }}
   */
  const addMember = useCallback((data) => {
    setError(null);

    if (!householdId) {
      return { success: false, errors: ['No household selected'] };
    }

    if (!data.user_id) {
      return { success: false, errors: ['User ID is required'] };
    }

    const validation = validateMember(data);
    if (!validation.valid) {
      return { success: false, errors: validation.errors };
    }

    // Check for duplicate
    const existing = storage.getWhere(STORAGE_KEYS.MEMBERS, m =>
      m.household_id === householdId && m.user_id === data.user_id
    );

    if (existing.length > 0) {
      return { success: false, errors: ['User is already a member'] };
    }

    // If this is the first member, make them admin
    const memberCount = members.length;
    const role = memberCount === 0 ? MEMBER_ROLES.ADMIN : (data.role ?? DEFAULT_MEMBER.role);

    const member = {
      ...DEFAULT_MEMBER,
      ...data,
      household_id: householdId,
      display_name: data.display_name.trim(),
      role,
    };

    const created = storage.create(STORAGE_KEYS.MEMBERS, member);

    if (!created) {
      return { success: false, errors: ['Failed to add member'] };
    }

    setMembers(prev => [...prev, created]);

    return { success: true, member: created };
  }, [householdId, members.length]);

  /**
   * Updates a member's information
   * @param {string} memberId - Member ID
   * @param {Object} updates - Fields to update
   * @returns {{ success: boolean, member?: Object, errors?: string[] }}
   */
  const updateMember = useCallback((memberId, updates) => {
    setError(null);

    if (!memberId) {
      return { success: false, errors: ['Member ID is required'] };
    }

    // Validate updates
    if (updates.display_name !== undefined) {
      const validation = validateMember({ display_name: updates.display_name });
      if (!validation.valid) {
        return { success: false, errors: validation.errors };
      }
      updates.display_name = updates.display_name.trim();
    }

    if (updates.capacity !== undefined) {
      const validation = validateMember({ capacity: updates.capacity, display_name: 'temp' });
      if (!validation.valid) {
        return { success: false, errors: validation.errors };
      }
    }

    const updated = storage.update(STORAGE_KEYS.MEMBERS, memberId, updates);

    if (!updated) {
      return { success: false, errors: ['Failed to update member'] };
    }

    setMembers(prev => prev.map(m => m.id === memberId ? updated : m));

    return { success: true, member: updated };
  }, []);

  /**
   * Removes a member from the household
   * @param {string} memberId - Member ID to remove
   * @returns {{ success: boolean, errors?: string[] }}
   */
  const removeMember = useCallback((memberId) => {
    setError(null);

    if (!memberId) {
      return { success: false, errors: ['Member ID is required'] };
    }

    const member = members.find(m => m.id === memberId);

    if (!member) {
      return { success: false, errors: ['Member not found'] };
    }

    // Prevent removing last admin
    if (member.role === MEMBER_ROLES.ADMIN) {
      const adminCount = admins.length;
      if (adminCount <= 1) {
        return { success: false, errors: ['Cannot remove the last admin'] };
      }
    }

    // Delete member
    const deleted = storage.delete(STORAGE_KEYS.MEMBERS, memberId);

    if (!deleted) {
      return { success: false, errors: ['Failed to remove member'] };
    }

    // Reassign or mark pending any assignments belonging to this member
    const assignments = storage.getWhere(STORAGE_KEYS.ASSIGNMENTS, a =>
      a.member_id === memberId && a.status !== 'completed'
    );

    for (const assignment of assignments) {
      storage.update(STORAGE_KEYS.ASSIGNMENTS, assignment.id, {
        member_id: null,
        status: 'unassigned',
        reason: 'member_removed',
      });
    }

    setMembers(prev => prev.filter(m => m.id !== memberId));

    return { success: true };
  }, [members, admins.length]);

  /**
   * Promotes a member to admin
   * @param {string} memberId - Member ID
   * @returns {{ success: boolean, errors?: string[] }}
   */
  const promoteToAdmin = useCallback((memberId) => {
    return updateMember(memberId, { role: MEMBER_ROLES.ADMIN });
  }, [updateMember]);

  /**
   * Demotes an admin to member
   * @param {string} memberId - Member ID
   * @returns {{ success: boolean, errors?: string[] }}
   */
  const demoteToMember = useCallback((memberId) => {
    setError(null);

    const member = members.find(m => m.id === memberId);

    if (!member) {
      return { success: false, errors: ['Member not found'] };
    }

    if (member.role !== MEMBER_ROLES.ADMIN) {
      return { success: false, errors: ['Member is not an admin'] };
    }

    // Prevent demoting last admin
    if (admins.length <= 1) {
      return { success: false, errors: ['Cannot demote the last admin'] };
    }

    return updateMember(memberId, { role: MEMBER_ROLES.MEMBER });
  }, [members, admins.length, updateMember]);

  /**
   * Updates a member's capacity
   * @param {string} memberId - Member ID
   * @param {number} capacity - New capacity (0-1)
   * @returns {{ success: boolean, errors?: string[] }}
   */
  const setCapacity = useCallback((memberId, capacity) => {
    if (typeof capacity !== 'number' || capacity < 0 || capacity > 1) {
      return { success: false, errors: ['Capacity must be between 0 and 1'] };
    }
    return updateMember(memberId, { capacity });
  }, [updateMember]);

  /**
   * Adds a preference for a member
   * @param {string} memberId - Member ID
   * @param {string} category - Chore category to prefer
   * @returns {{ success: boolean, errors?: string[] }}
   */
  const addPreference = useCallback((memberId, category) => {
    const member = members.find(m => m.id === memberId);
    if (!member) {
      return { success: false, errors: ['Member not found'] };
    }

    const preferences = [...(member.preferences || [])];
    if (!preferences.includes(category)) {
      preferences.push(category);
    }

    return updateMember(memberId, { preferences });
  }, [members, updateMember]);

  /**
   * Removes a preference from a member
   * @param {string} memberId - Member ID
   * @param {string} category - Chore category to remove
   * @returns {{ success: boolean, errors?: string[] }}
   */
  const removePreference = useCallback((memberId, category) => {
    const member = members.find(m => m.id === memberId);
    if (!member) {
      return { success: false, errors: ['Member not found'] };
    }

    const preferences = (member.preferences || []).filter(p => p !== category);
    return updateMember(memberId, { preferences });
  }, [members, updateMember]);

  /**
   * Adds an exclusion for a member (chore they cannot do)
   * @param {string} memberId - Member ID
   * @param {string} choreId - Chore ID to exclude
   * @returns {{ success: boolean, errors?: string[] }}
   */
  const addExclusion = useCallback((memberId, choreId) => {
    const member = members.find(m => m.id === memberId);
    if (!member) {
      return { success: false, errors: ['Member not found'] };
    }

    const exclusions = [...(member.exclusions || [])];
    if (!exclusions.includes(choreId)) {
      exclusions.push(choreId);
    }

    return updateMember(memberId, { exclusions });
  }, [members, updateMember]);

  /**
   * Removes an exclusion from a member
   * @param {string} memberId - Member ID
   * @param {string} choreId - Chore ID to remove from exclusions
   * @returns {{ success: boolean, errors?: string[] }}
   */
  const removeExclusion = useCallback((memberId, choreId) => {
    const member = members.find(m => m.id === memberId);
    if (!member) {
      return { success: false, errors: ['Member not found'] };
    }

    const exclusions = (member.exclusions || []).filter(e => e !== choreId);
    return updateMember(memberId, { exclusions });
  }, [members, updateMember]);

  /**
   * Sets travel dates for a member (dates they're unavailable)
   * @param {string} memberId - Member ID
   * @param {Array<{start: string, end: string}>} travelDates - Travel date ranges
   * @returns {{ success: boolean, errors?: string[] }}
   */
  const setTravelDates = useCallback((memberId, travelDates) => {
    if (!Array.isArray(travelDates)) {
      return { success: false, errors: ['Travel dates must be an array'] };
    }

    // Validate date ranges
    for (const range of travelDates) {
      if (!range.start || !range.end) {
        return { success: false, errors: ['Each travel date must have start and end'] };
      }
      const start = new Date(range.start);
      const end = new Date(range.end);
      if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        return { success: false, errors: ['Invalid date format'] };
      }
      if (end < start) {
        return { success: false, errors: ['End date must be after start date'] };
      }
    }

    return updateMember(memberId, { travel_dates: travelDates });
  }, [updateMember]);

  /**
   * Checks if a member is available on a given date
   * @param {string} memberId - Member ID
   * @param {Date|string} date - Date to check
   * @returns {boolean} True if available
   */
  const isMemberAvailable = useCallback((memberId, date) => {
    const member = members.find(m => m.id === memberId);
    if (!member) return false;

    // Capacity 0 means unavailable
    if (member.capacity === 0) return false;

    const checkDate = new Date(date);
    if (isNaN(checkDate.getTime())) return true;

    // Check travel dates
    const travelDates = member.travel_dates || [];
    for (const range of travelDates) {
      const start = new Date(range.start);
      const end = new Date(range.end);
      if (checkDate >= start && checkDate <= end) {
        return false;
      }
    }

    return true;
  }, [members]);

  /**
   * Gets a member by ID
   * @param {string} memberId - Member ID
   * @returns {Object|null} Member or null
   */
  const getMemberById = useCallback((memberId) => {
    return members.find(m => m.id === memberId) ?? null;
  }, [members]);

  /**
   * Gets a member by user ID
   * @param {string} userId - User ID
   * @returns {Object|null} Member or null
   */
  const getMemberByUserId = useCallback((userId) => {
    return members.find(m => m.user_id === userId) ?? null;
  }, [members]);

  return {
    // State
    members,
    currentMember,
    currentUserId,
    loading,
    error,

    // Role checks
    isCurrentUserAdmin,
    admins,

    // Auth
    setCurrentUser,

    // CRUD operations
    addMember,
    updateMember,
    removeMember,

    // Role management
    promoteToAdmin,
    demoteToMember,

    // Preferences and capacity
    setCapacity,
    addPreference,
    removePreference,
    addExclusion,
    removeExclusion,
    setTravelDates,

    // Utility
    isMemberAvailable,
    getMemberById,
    getMemberByUserId,

    // Convenience
    memberCount: members.length,
    hasMembers: members.length > 0,
  };
}

export default useMembers;
