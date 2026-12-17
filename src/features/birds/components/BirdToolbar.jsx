import { ActionIcon, NativeSelect, TextInput } from '@mantine/core';
import { IconSearch, IconX } from '@tabler/icons-react';
import styles from './BirdDiscovery.module.css';

export function BirdToolbar({ title, showControls, query, onQueryChange, sort, onSortChange, resultCount }) {
  return (
    <div className={styles.toolbar}>
      <h2 id="results-title" tabIndex={-1} className={styles.resultsTitle}>{title}</h2>
      {showControls && (
        <>
          <TextInput
            className={styles.searchInput}
            type="search"
            radius={0}
            size="md"
            rightSectionWidth={44}
            aria-label="Buscar aves por nombre común, inglés o científico"
            placeholder="Buscar ave"
            value={query}
            onChange={(event) => onQueryChange(event.currentTarget.value)}
            leftSection={<IconSearch aria-hidden="true" size={18} />}
            rightSection={query.trim() ? (
              <ActionIcon
                variant="subtle"
                color="gray"
                size={44}
                aria-label="Limpiar búsqueda"
                onClick={() => onQueryChange('')}
              >
                <IconX aria-hidden="true" size={16} />
              </ActionIcon>
            ) : null}
          />
          <NativeSelect
            className={styles.sortSelect}
            radius={0}
            size="md"
            aria-label="Ordenar aves por nombre"
            value={sort}
            onChange={(event) => onSortChange(event.currentTarget.value)}
            data={[
              { value: 'name-asc', label: 'Nombre A–Z' },
              { value: 'name-desc', label: 'Nombre Z–A' },
            ]}
          />
          <p className="visually-hidden" role="status">
            {resultCount === 1 ? '1 ave encontrada' : `${resultCount} aves encontradas`}
          </p>
        </>
      )}
    </div>
  );
}
