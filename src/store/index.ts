import { configureStore } from '@reduxjs/toolkit';
import plansReducer from './slices/plansSlice';
import voiceReducer from './slices/voiceSlice';

export const store = configureStore({
  reducer: {
    plans: plansReducer,
    voice: voiceReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST'],
      },
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
