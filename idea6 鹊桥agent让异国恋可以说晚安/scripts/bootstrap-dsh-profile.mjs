/**
 * 我是 DSH profile 物化脚本：把模板写成 `.runtime/dsh-home/profiles/queqiao/`。
 * 要改 profile 叠哪些 plugin 时读我。启动进程请跑 `scripts/start.mjs`，别拿我当 start。
 */
import { mkdir, cp, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { QUEQIAO_ROOT, DSH_HOME } from './repo.mjs'

function materialize(text, absRepo) {
  return text.replaceAll('<ABS_REPO>', absRepo)
}

export async function bootstrapDshProfile() {
  const absRepo = QUEQIAO_ROOT
  const profileDir = join(DSH_HOME, 'profiles/queqiao')
  const presetDir = join(DSH_HOME, '.agent-presets/queqiao-participant')
  await mkdir(profileDir, { recursive: true })
  await mkdir(presetDir, { recursive: true })
  await mkdir(join(DSH_HOME, 'sessions'), { recursive: true })

  const pkg = await readFile(
    join(QUEQIAO_ROOT, 'config/dsh/profile.package.template.json'),
    'utf8',
  )
  await writeFile(join(profileDir, 'package.json'), pkg)

  const patch = await readFile(
    join(QUEQIAO_ROOT, 'config/dsh/profile.patch.template.yml'),
    'utf8',
  )
  await writeFile(join(profileDir, 'cordis.patch.yml'), materialize(patch, absRepo))

  const agent = await readFile(
    join(QUEQIAO_ROOT, 'config/dsh/agent-presets/queqiao-participant/agent.cordis.template.yml'),
    'utf8',
  )
  await writeFile(join(presetDir, 'agent.cordis.yml'), materialize(agent, absRepo))

  await cp(
    join(QUEQIAO_ROOT, 'config/dsh/agent-presets/queqiao-participant/preset.yml'),
    join(presetDir, 'preset.yml'),
  )

  return { profileDir, presetDir }
}
