import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import { offlineBuild } from './build/offline-build.js'

const pages = new URL('./pages/', import.meta.url)

export default defineConfig({
  root: fileURLToPath(pages),
  base: './',
  publicDir: '../public',
  plugins: [offlineBuild()],
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    rolldownOptions: {
      input: {
        home: fileURLToPath(new URL('index.html', pages)),
        recover: fileURLToPath(new URL('recover/index.html', pages)),
        recoverReset: fileURLToPath(new URL('recover/reset/index.html', pages)),
        login: fileURLToPath(new URL('login/index.html', pages)),
        register: fileURLToPath(new URL('register/index.html', pages)),
        ageConfirmation: fileURLToPath(
          new URL('age-confirmation/index.html', pages),
        ),
        goals: fileURLToPath(new URL('metas/index.html', pages)),
        pomodoro: fileURLToPath(new URL('pomodoro/index.html', pages)),
        newGoal: fileURLToPath(new URL('metas/nueva/index.html', pages)),
        profileActivity: fileURLToPath(
          new URL('profile/activity/index.html', pages),
        ),
        profileAchievements: fileURLToPath(
          new URL('profile/achievements/index.html', pages),
        ),
        profile: fileURLToPath(new URL('profile/index.html', pages)),
        ranking: fileURLToPath(new URL('ranking/index.html', pages)),
        dashboard: fileURLToPath(new URL('home/index.html', pages)),
        preferences: fileURLToPath(new URL('preferences/index.html', pages)),
        validation: fileURLToPath(new URL('validation/index.html', pages)),
        agenda: fileURLToPath(new URL('agenda/index.html', pages)),
        notFound: fileURLToPath(new URL('not-found/index.html', pages)),
        offline: fileURLToPath(new URL('offline/index.html', pages)),
        subgoal: fileURLToPath(new URL('subgoal/index.html', pages)),
        adminPanel: fileURLToPath(new URL('admin/index.html', pages)),
        adminAccounts: fileURLToPath(
          new URL('admin/accounts/index.html', pages),
        ),
        adminEvidences: fileURLToPath(
          new URL('admin/evidence-list/index.html', pages),
        ),
        adminEvidenceDetail: fileURLToPath(
          new URL('admin/evidence-list/detail/index.html', pages),
        ),
        adminAccountDetail: fileURLToPath(
          new URL('admin/accounts/detail/index.html', pages),
        ),
        adminAccountCreate: fileURLToPath(
          new URL('admin/accounts/new/index.html', pages),
        ),
        adminAccountEdit: fileURLToPath(
          new URL('admin/accounts/edit/index.html', pages),
        ),
        adminRanking: fileURLToPath(new URL('admin/ranking/index.html', pages)),
        adminMetrics: fileURLToPath(new URL('admin/metrics/index.html', pages)),
        adminMetricsLlm: fileURLToPath(
          new URL('admin/metrics/llm/index.html', pages),
        ),
        adminPersistentErrors: fileURLToPath(
          new URL('admin/persistent-errors/index.html', pages),
        ),
        adminPersistentErrorDetail: fileURLToPath(
          new URL('admin/persistent-errors/detail/index.html', pages),
        ),
      },
    },
  },
})
