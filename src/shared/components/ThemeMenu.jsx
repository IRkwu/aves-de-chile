import { Menu, UnstyledButton, useMantineColorScheme } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import {
  IconDeviceDesktop,
  IconMoon,
  IconSun,
} from '@tabler/icons-react';

const OPTIONS = [
  { value: 'light', label: 'Claro', Icon: IconSun },
  { value: 'dark', label: 'Oscuro', Icon: IconMoon },
  { value: 'auto', label: 'Usar sistema', Icon: IconDeviceDesktop },
];

export function ThemeMenu() {
  const { colorScheme, setColorScheme, clearColorScheme } = useMantineColorScheme();
  const systemPrefersDark = useMediaQuery('(prefers-color-scheme: dark)');
  const resolvedScheme =
    colorScheme === 'auto' ? (systemPrefersDark ? 'dark' : 'light') : colorScheme;
  const resolvedLabel = resolvedScheme === 'dark' ? 'oscuro' : 'claro';

  return (
    <Menu shadow="md" position="bottom-end" withinPortal aria-label="Preferencia de tema">
      <Menu.Target>
        <UnstyledButton
          type="button"
          className="theme-menu-trigger"
          aria-label={`Cambiar tema. Tema actual: ${resolvedLabel}.`}
        >
          <IconSun aria-hidden="true" size={20} stroke={1.8} />
          <span>Tema</span>
        </UnstyledButton>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Label>Apariencia</Menu.Label>
        {OPTIONS.map(({ value, label, Icon }) => (
          <Menu.Item
            key={value}
            leftSection={<Icon aria-hidden="true" size={18} />}
            data-active={colorScheme === value || undefined}
            onClick={() => (value === 'auto' ? clearColorScheme() : setColorScheme(value))}
          >
            {label}
          </Menu.Item>
        ))}
      </Menu.Dropdown>
    </Menu>
  );
}