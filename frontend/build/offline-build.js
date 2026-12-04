import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { posix } from 'node:path'

const offlinePage = 'offline/index.html'
const offlineDirectory = posix.dirname(offlinePage)

export function offlineBuild() {
  return {
    name: 'focusstrike-contingency',
    apply: 'build',
    generateBundle: {
      order: 'post',
      async handler(_options, bundle) {
        const html = bundle[offlinePage]?.source
        if (typeof html !== 'string')
          this.error(`Falta la entrada ${offlinePage}`)

        const files = new Set([offlinePage])
        function include(file) {
          if (files.has(file)) return
          files.add(file)
          const chunk = bundle[file]
          for (const dependency of chunk?.imports ?? []) include(dependency)
        }

        for (const [, reference] of html.matchAll(
          /\b(?:href|src)="(\.[^"]+)"/g,
        )) {
          include(posix.join(offlineDirectory, reference))
        }

        const source = await readFile(
          new URL('offline-worker.js', import.meta.url),
          'utf8',
        )
        const version = createHash('sha256')
          .update(html)
          .update(source)
          .update(JSON.stringify([...files]))
          .digest('hex')
          .slice(0, 16)
        this.emitFile({
          type: 'asset',
          fileName: 'offline-worker.js',
          source: `const version = ${JSON.stringify(version)}\nconst files = ${JSON.stringify([...files])}\n${source}`,
        })
      },
    },
  }
}
