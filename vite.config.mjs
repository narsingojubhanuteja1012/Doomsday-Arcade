import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import { games } from './src/catalog.ts'

let outputDirectory

export default defineConfig({
  plugins: [{
    name: 'static-game-entries',
    apply: 'build',
    configResolved(config) {
      outputDirectory = resolve(config.root, config.build.outDir)
    },
    async closeBundle() {
      const page = await readFile(resolve(outputDirectory, 'index.html'), 'utf8')
      await Promise.all(games.map(async ({ slug, title }) => {
        const folder = resolve(outputDirectory, 'games', slug)
        await mkdir(folder, { recursive: true })
        await writeFile(resolve(folder, 'index.html'), page.replace(
          '<title>Doomsday Arcade</title>',
          '<title>' + title + ' | Doomsday Arcade</title>'
        ))
      }))
    }
  }]
})
