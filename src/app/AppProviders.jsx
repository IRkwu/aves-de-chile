import {
  MantineProvider,
  createTheme,
  localStorageColorSchemeManager,
} from '@mantine/core';

const colorSchemeManager = localStorageColorSchemeManager({
  key: 'aves-chilenas-theme',
});

const theme = createTheme({
  primaryColor: 'forest',
  fontFamily: 'Barlow, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
  headings: {
    fontFamily: '"Barlow Condensed", "Arial Narrow", sans-serif',
  },
  colors: {
    forest: ['#edf9f3', '#d4f1e2', '#a8e2c7', '#78d1aa', '#4abe8c', '#2aa66f', '#17865a', '#106b49', '#0c553b', '#083d2c'],
  },
});

export function AppProviders({ children }) {
  return (
    <MantineProvider
      theme={theme}
      defaultColorScheme="auto"
      colorSchemeManager={colorSchemeManager}
    >
      {children}
    </MantineProvider>
  );
}