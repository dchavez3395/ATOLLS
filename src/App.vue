<script setup lang="ts">
import { ref } from "vue";

const navItems = [
  { to: "/", label: "Dashboard" },
  { to: "/quiz", label: "Quiz" },
  { to: "/code-practice", label: "Code Practice" },
  { to: "/scenarios", label: "Scenarios" },
  { to: "/live-case", label: "Live Case" },
  { to: "/study-guide", label: "Study Guide" },
  { to: "/mock-interview", label: "Mock Interview" },
];

const sidebarOpen = ref(true);
</script>

<template>
  <div class="app-shell" :class="{ 'sidebar-collapsed': !sidebarOpen }">
    <aside class="sidebar" aria-label="Primary navigation">
      <div class="sidebar-header">
        <RouterLink class="brand" to="/" :aria-label="sidebarOpen ? undefined : 'Atolls Prep home'">
        <span class="brand-mark">A</span>
          <span class="brand-text">
          <strong>Atolls Prep</strong>
          <small>Frontend interview practice</small>
        </span>
      </RouterLink>
        <button
          type="button"
          class="sidebar-toggle"
          :aria-expanded="sidebarOpen"
          :aria-label="sidebarOpen ? 'Close sidebar' : 'Open sidebar'"
          :title="sidebarOpen ? 'Close sidebar' : 'Open sidebar'"
          @click="sidebarOpen = !sidebarOpen"
        >
          <span class="toggle-icon" aria-hidden="true"></span>
        </button>
      </div>
      <nav v-show="sidebarOpen" class="nav-list" aria-label="Main sections">
        <RouterLink v-for="item in navItems" :key="item.to" :to="item.to" active-class="active">
          {{ item.label }}
        </RouterLink>
      </nav>
    </aside>

    <main class="main-panel">
      <RouterView />
    </main>
  </div>
</template>

<style scoped>
.app-shell {
  display: grid;
  grid-template-columns: 17rem minmax(0, 1fr);
  min-height: 100vh;
}

.app-shell.sidebar-collapsed {
  grid-template-columns: 4.75rem minmax(0, 1fr);
}

.sidebar {
  position: sticky;
  top: 0;
  display: grid;
  align-content: start;
  gap: 1.25rem;
  height: 100vh;
  padding: 1.25rem;
  border-right: 1px solid var(--line);
  background: #ffffff;
}

.sidebar-header {
  display: flex;
  gap: 0.75rem;
  align-items: center;
  justify-content: space-between;
}

.brand {
  display: flex;
  gap: 0.75rem;
  align-items: center;
  min-width: 0;
  text-decoration: none;
}

.brand-mark {
  display: inline-grid;
  place-items: center;
  width: 2.4rem;
  height: 2.4rem;
  color: white;
  background: var(--primary);
  border-radius: 8px;
  font-weight: 800;
}

.brand strong,
.brand small {
  display: block;
}

.brand-text {
  min-width: 0;
}

.brand small {
  color: var(--muted);
  font-size: 0.78rem;
}

.sidebar-toggle {
  display: inline-grid;
  flex: 0 0 auto;
  width: 2.25rem;
  height: 2.25rem;
  place-items: center;
  color: var(--primary);
  background: #fff;
  border: 1px solid var(--line);
}

.sidebar-toggle:hover {
  color: #fff;
  background: var(--primary);
  border-color: var(--primary);
}

.toggle-icon {
  width: 0.7rem;
  height: 0.7rem;
  border-top: 2px solid currentColor;
  border-left: 2px solid currentColor;
  transform: translateX(0.12rem) rotate(-45deg);
}

.sidebar-collapsed .sidebar {
  padding-inline: 1.15rem;
}

.sidebar-collapsed .sidebar-header {
  justify-content: center;
}

.sidebar-collapsed .brand-text {
  display: none;
}

.sidebar-collapsed .sidebar-toggle {
  position: absolute;
  top: 4.2rem;
  left: 1.25rem;
}

.sidebar-collapsed .toggle-icon {
  transform: translateX(-0.12rem) rotate(135deg);
}

.nav-list {
  display: grid;
  gap: 0.35rem;
}

.nav-list a {
  padding: 0.7rem 0.75rem;
  color: #334155;
  text-decoration: none;
  border-radius: 6px;
}

.nav-list a:hover,
.nav-list a.active {
  color: #0f172a;
  background: var(--surface-strong);
}

.main-panel {
  min-width: 0;
  padding: 2rem;
}

@media (max-width: 860px) {
  .app-shell {
    grid-template-columns: 1fr;
  }

  .app-shell.sidebar-collapsed {
    grid-template-columns: 1fr;
  }

  .sidebar {
    position: static;
    height: auto;
    padding: 1rem;
    border-right: 0;
    border-bottom: 1px solid var(--line);
  }

  .sidebar-collapsed .sidebar {
    padding-inline: 1rem;
  }

  .sidebar-collapsed .sidebar-header {
    justify-content: space-between;
  }

  .sidebar-collapsed .brand-text {
    display: block;
  }

  .sidebar-collapsed .sidebar-toggle {
    position: static;
  }

  .nav-list {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .main-panel {
    padding: 1rem;
  }
}
</style>
