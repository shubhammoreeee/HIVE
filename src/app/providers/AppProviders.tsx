import React from 'react';
import type { ReactNode } from 'react';
import { Provider } from 'react-redux';

import { store } from '../store/store';
import { ThemeProvider } from '../../shared/theme/ThemeProvider';

interface AppProvidersProps {
  children: ReactNode;
}

export default function AppProviders({
  children,
}: AppProvidersProps) {
  return (
    <Provider store={store}>
      <ThemeProvider>
        {children}
      </ThemeProvider>
    </Provider>
  );
}