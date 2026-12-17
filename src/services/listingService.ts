/**
 * PROFESSIONAL & BUSINESS LISTING SERVICE — LESS CREATION
 * Enables discovery and connection with verified Advocates, CAs,
 * Consultants, Designers, Developers, and Documentation professionals.
 */

import { ProfessionalListing } from '../types';

export const INITIAL_PROFESSIONALS: ProfessionalListing[] = [];

const LOCAL_STORAGE_LISTINGS_KEY = 'less_creation_custom_listings';

export const listingService = {
  getListings(): ProfessionalListing[] {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_LISTINGS_KEY);
      if (stored) {
        const custom: ProfessionalListing[] = JSON.parse(stored);
        return [...custom, ...INITIAL_PROFESSIONALS];
      }
    } catch {}
    return INITIAL_PROFESSIONALS;
  },

  addListing(listing: Omit<ProfessionalListing, 'id' | 'status'>): ProfessionalListing {
    const newListing: ProfessionalListing = {
      ...listing,
      id: `pro-custom-${Date.now()}`,
      status: 'active'
    };

    try {
      const existing = this.getListings().filter(p => p.id.startsWith('pro-custom-'));
      localStorage.setItem(LOCAL_STORAGE_LISTINGS_KEY, JSON.stringify([newListing, ...existing]));
    } catch {}

    return newListing;
  }
};
