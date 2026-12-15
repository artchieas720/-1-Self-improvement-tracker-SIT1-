import { focusManager, QueryClient } from '@tanstack/react-query';
import { AppState } from 'react-native';

// Odczyty ponawiane do 3 razy (I04); zapisów nie ponawiamy sami, robi to użytkownik („Spróbuj ponownie”).
export const queryClient = new QueryClient({ defaultOptions: { queries: { retry: 3 } } });

// Powrót aplikacji na pierwszy plan odświeża dane, a z nimi pominięcia (F11 kryt. 3).
AppState.addEventListener('change', (state) => focusManager.setFocused(state === 'active'));
