import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { businessService } from '../../services/businessService';
import { Business, BusinessesResponse, BusinessesState, Class } from '../../types/business';

// Initial state
const initialState: BusinessesState = {
  businesses: [],
  isLoading: false,
  error: null,
  total: 0,
  page: 1,
  limit: 20,
  hasMore: true,
  selectedBusiness: null,
  availableClasses: [],
  classesLoading: false,
  classesError: null,
  selectedClassToBook: null,
  trainers: [],
  trainersLoading: false,
  trainersError: null,
};

// Async thunks
export const fetchBusinesses = createAsyncThunk(
  'businesses/fetchBusinesses',
  async ({ page = 1, limit = 20 }: { page?: number; limit?: number } = {}): Promise<BusinessesResponse> => {
    const response = await businessService.fetchBusinesses(page, limit);
    return response;
  }
);

export const loadMoreBusinesses = createAsyncThunk(
  'businesses/loadMoreBusinesses',
  async (_, { getState }): Promise<BusinessesResponse> => {
    const state = getState() as { businesses: BusinessesState };
    const nextPage = state.businesses.page + 1;
    const response = await businessService.fetchBusinesses(nextPage, state.businesses.limit);
    return response;
  }
);

export const refreshBusinesses = createAsyncThunk(
  'businesses/refreshBusinesses',
  async (): Promise<BusinessesResponse> => {
    const response = await businessService.fetchBusinesses(1, 20);
    return response;
  }
);

export const createBusiness = createAsyncThunk(
  'businesses/createBusiness',
  async (businessData: Omit<Business, 'id' | 'createdAt' | 'updatedAt'>): Promise<Business> => {
    const response = await businessService.createBusiness(businessData);
    return response;
  }
);

export const updateBusiness = createAsyncThunk(
  'businesses/updateBusiness',
  async ({ businessId, businessData }: { businessId: string; businessData: Partial<Omit<Business, 'id' | 'createdAt' | 'updatedAt'>> }): Promise<Business> => {
    const response = await businessService.updateBusiness(businessId, businessData);
    return response;
  }
);

export const deleteBusiness = createAsyncThunk(
  'businesses/deleteBusiness',
  async (businessId: string): Promise<string> => {
    await businessService.deleteBusiness(businessId);
    return businessId;
  }
);

export const getBusinessById = createAsyncThunk(
  'businesses/getBusinessById',
  async (businessId: string): Promise<Business> => {
    const response = await businessService.getBusinessById(businessId);
    return response;
  }
);

// Fetch businesses with delay to ensure token is set
export const fetchBusinessesWithDelay = createAsyncThunk(
  'businesses/fetchBusinessesWithDelay',
  async ({ page = 1, limit = 20, delay = 1000 }: { page?: number; limit?: number; delay?: number } = {}, { getState }): Promise<BusinessesResponse> => {
    // Check if user is authenticated before proceeding
    const state = getState() as { auth: any };
    if (!state.auth.isAuthenticated || !state.auth.user) {
      throw new Error('User not authenticated');
    }
    
    // Add a small delay to ensure token is properly set
    await new Promise(resolve => setTimeout(resolve, delay));
    
    const response = await businessService.fetchBusinesses(page, limit);
    return response;
  }
);

// Fetch classes for a specific business
export const fetchClasses = createAsyncThunk(
  'businesses/fetchClasses',
  async (businessId: string): Promise<Class[]> => {
    const response = await businessService.fetchClasses(businessId);
    return response;
  }
);

// Fetch trainers for a specific business
export const fetchTrainers = createAsyncThunk(
  'businesses/fetchTrainers',
  async (businessId: string): Promise<any[]> => {
    const response = await businessService.fetchTrainers(businessId);
    return response;
  }
);

// Book a class
export const bookClass = createAsyncThunk(
  'businesses/bookClass',
  async ({ businessId, classId, notes }: { businessId: string; classId: string; notes: string }): Promise<void> => {
    await businessService.bookClass(businessId, classId, notes);
  }
);

// Create a class (for trainers)
export const createClass = createAsyncThunk(
  'businesses/createClass',
  async ({ businessId, classData }: { 
    businessId: string; 
    classData: {
      name: string;
      schedule: string;
      duration: number;
      capacity: number;
      price: number;
      description: string;
      trainer_ids: number[];
    }
  }): Promise<Class> => {
    const response = await businessService.createClass(businessId, classData);
    return response;
  }
);

// Slice
const businessesSlice = createSlice({
  name: 'businesses',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setError: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
      state.isLoading = false;
    },
    clearBusinesses: (state) => {
      state.businesses = [];
      state.total = 0;
      state.page = 1;
      state.hasMore = true;
      state.error = null;
    },
    setBusinesses: (state, action: PayloadAction<Business[]>) => {
      state.businesses = action.payload;
    },
    addBusiness: (state, action: PayloadAction<Business>) => {
      state.businesses.unshift(action.payload);
      state.total += 1;
    },
    updateBusinessLocal: (state, action: PayloadAction<Business>) => {
      const index = state.businesses.findIndex(business => business.id === action.payload.id);
      if (index !== -1) {
        state.businesses[index] = action.payload;
      }
    },
    removeBusinessLocal: (state, action: PayloadAction<string>) => {
      state.businesses = state.businesses.filter(business => business.id !== action.payload);
      state.total = Math.max(0, state.total - 1);
    },
    setSelectedBusiness: (state, action: PayloadAction<Business | null>) => {
      state.selectedBusiness = action.payload;
      // Clear previous classes when business changes
      state.availableClasses = [];
      state.classesError = null;
      // Clear selected class when business changes
      state.selectedClassToBook = null;
    },
    setSelectedClassToBook: (state, action: PayloadAction<Class | null>) => {
      state.selectedClassToBook = action.payload;
    },
  },
  extraReducers: (builder) => {
    // Fetch businesses
    builder
      .addCase(fetchBusinesses.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchBusinesses.fulfilled, (state, action) => {
        state.isLoading = false;
        state.businesses = action.payload.businesses;
        state.total = action.payload.total;
        state.page = action.payload.page;
        state.limit = action.payload.limit;
        state.hasMore = state.businesses.length < state.total;
        state.error = null;
        
        // Auto-select first business if none is selected
        if (action.payload.businesses.length > 0 && !state.selectedBusiness) {
          state.selectedBusiness = action.payload.businesses[0];
        }
      })
      .addCase(fetchBusinesses.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to fetch businesses';
      });

    // Load more businesses
    builder
      .addCase(loadMoreBusinesses.pending, (state) => {
        // Don't set isLoading to true for load more to avoid blocking UI
        state.error = null;
      })
      .addCase(loadMoreBusinesses.fulfilled, (state, action) => {
        // Append new businesses to existing list
        state.businesses = [...state.businesses, ...action.payload.businesses];
        state.total = action.payload.total;
        state.page = action.payload.page;
        state.limit = action.payload.limit;
        state.hasMore = state.businesses.length < state.total;
        state.error = null;
      })
      .addCase(loadMoreBusinesses.rejected, (state, action) => {
        state.error = action.error.message || 'Failed to load more businesses';
      });

    // Refresh businesses
    builder
      .addCase(refreshBusinesses.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(refreshBusinesses.fulfilled, (state, action) => {
        state.isLoading = false;
        state.businesses = action.payload.businesses;
        state.total = action.payload.total;
        state.page = action.payload.page;
        state.limit = action.payload.limit;
        state.hasMore = state.businesses.length < state.total;
        state.error = null;
      })
      .addCase(refreshBusinesses.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to refresh businesses';
      });

    // Create business
    builder
      .addCase(createBusiness.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createBusiness.fulfilled, (state, action) => {
        state.isLoading = false;
        state.businesses.unshift(action.payload);
        state.total += 1;
        state.error = null;
      })
      .addCase(createBusiness.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to create business';
      });

    // Update business
    builder
      .addCase(updateBusiness.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateBusiness.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.businesses.findIndex(business => business.id === action.payload.id);
        if (index !== -1) {
          state.businesses[index] = action.payload;
        }
        state.error = null;
      })
      .addCase(updateBusiness.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to update business';
      });

    // Delete business
    builder
      .addCase(deleteBusiness.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteBusiness.fulfilled, (state, action) => {
        state.isLoading = false;
        state.businesses = state.businesses.filter(business => business.id !== action.payload);
        state.total = Math.max(0, state.total - 1);
        state.error = null;
      })
      .addCase(deleteBusiness.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to delete business';
      });

    // Get business by ID
    builder
      .addCase(getBusinessById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getBusinessById.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.businesses.findIndex(business => business.id === action.payload.id);
        if (index !== -1) {
          state.businesses[index] = action.payload;
        } else {
          state.businesses.push(action.payload);
        }
        state.error = null;
      })
      .addCase(getBusinessById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to get business';
      });

    // Fetch businesses with delay
    builder
      .addCase(fetchBusinessesWithDelay.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchBusinessesWithDelay.fulfilled, (state, action) => {
        state.isLoading = false;
        state.businesses = action.payload.businesses;
        state.total = action.payload.total;
        state.page = action.payload.page;
        state.limit = action.payload.limit;
        state.hasMore = state.businesses.length < state.total;
        state.error = null;
        
        // Auto-select first business if none is selected
        if (action.payload.businesses.length > 0 && !state.selectedBusiness) {
          state.selectedBusiness = action.payload.businesses[0];
        }
      })
      .addCase(fetchBusinessesWithDelay.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to fetch businesses';
      });

    // Fetch classes
    builder
      .addCase(fetchClasses.pending, (state) => {
        state.classesLoading = true;
        state.classesError = null;
      })
      .addCase(fetchClasses.fulfilled, (state, action) => {
        state.classesLoading = false;
        state.availableClasses = action.payload;
        state.classesError = null;
      })
      .addCase(fetchClasses.rejected, (state, action) => {
        state.classesLoading = false;
        state.classesError = action.error.message || 'Failed to fetch classes';
      });

    // Fetch trainers
    builder
      .addCase(fetchTrainers.pending, (state) => {
        state.trainersLoading = true;
        state.trainersError = null;
      })
      .addCase(fetchTrainers.fulfilled, (state, action) => {
        state.trainersLoading = false;
        state.trainers = action.payload;
        state.trainersError = null;
      })
      .addCase(fetchTrainers.rejected, (state, action) => {
        state.trainersLoading = false;
        state.trainersError = action.error.message || 'Failed to fetch trainers';
      });

    // Book class
    builder
      .addCase(bookClass.pending, (state) => {
        // You could add a booking loading state here if needed
      })
      .addCase(bookClass.fulfilled, (state) => {
        // Clear selected class after successful booking
        state.selectedClassToBook = null;
      })
      .addCase(bookClass.rejected, (state, action) => {
        // Error handling is done in the component with Alert
        console.error('Book class failed:', action.error.message);
      });

    // Create class
    builder
      .addCase(createClass.pending, (state) => {
        state.classesLoading = true;
        state.classesError = null;
      })
      .addCase(createClass.fulfilled, (state, action) => {
        state.classesLoading = false;
        // Add the newly created class to the available classes list
        state.availableClasses.push(action.payload);
        state.classesError = null;
      })
      .addCase(createClass.rejected, (state, action) => {
        state.classesLoading = false;
        state.classesError = action.error.message || 'Failed to create class';
      });
  },
});

// Export actions
export const {
  clearError,
  setError,
    clearBusinesses,
    setBusinesses,
    addBusiness,
    updateBusinessLocal,
    removeBusinessLocal,
    setSelectedBusiness,
    setSelectedClassToBook,
} = businessesSlice.actions;

// Export selectors
export const selectBusinesses = (state: { businesses: BusinessesState }) => state.businesses.businesses;
export const selectBusinessesLoading = (state: { businesses: BusinessesState }) => state.businesses.isLoading;
export const selectBusinessesError = (state: { businesses: BusinessesState }) => state.businesses.error;
export const selectBusinessesTotal = (state: { businesses: BusinessesState }) => state.businesses.total;
export const selectBusinessesPage = (state: { businesses: BusinessesState }) => state.businesses.page;
export const selectBusinessesLimit = (state: { businesses: BusinessesState }) => state.businesses.limit;
export const selectBusinessesHasMore = (state: { businesses: BusinessesState }) => state.businesses.hasMore;
export const selectBusinessById = (id: string) => (state: { businesses: BusinessesState }) => 
  state.businesses.businesses.find(business => business.id === id);
export const selectSelectedBusiness = (state: { businesses: BusinessesState }) => state.businesses.selectedBusiness;
export const selectAvailableClasses = (state: { businesses: BusinessesState }) => state.businesses.availableClasses;
export const selectClassesLoading = (state: { businesses: BusinessesState }) => state.businesses.classesLoading;
export const selectClassesError = (state: { businesses: BusinessesState }) => state.businesses.classesError;
export const selectSelectedClassToBook = (state: { businesses: BusinessesState }) => state.businesses.selectedClassToBook;
export const selectTrainers = (state: { businesses: BusinessesState }) => state.businesses.trainers;
export const selectTrainersLoading = (state: { businesses: BusinessesState }) => state.businesses.trainersLoading;
export const selectTrainersError = (state: { businesses: BusinessesState }) => state.businesses.trainersError;

export default businessesSlice.reducer;
