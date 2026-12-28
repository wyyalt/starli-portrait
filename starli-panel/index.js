/** Host half: a slash command that turns a panel payload into a user message. */
import { randomUUID } from 'node:crypto'

export const name = 'starli-panel'
export const inject = ['commands']

const COMMAND = 'starli'

function composeMessage(payload) {
  const theme = String(payload.theme || '经典星光写真')
  const mood = String(payload.mood || '').trim() || '由你搭配'
  const framing = String(payload.framing || '').trim()
  const extra = String(payload.extra || '').trim()

  const lines = [
    '星璃写真请求：',
    `主题：${theme}`,
    `情绪：${mood}`,
    framing ? `景别：${framing}` : '景别：由星璃按主题与情绪推荐具体景别并说明理由',
  ]
  if (extra) lines.push(`补充要求：${extra}`)
  lines.push('请按 starli skill 的流程展示完整提示词，等我确认后再交给本地 Codex CLI 生成。')
  return lines.join('\n')
}

export function apply(ctx) {
  ctx.commands.register({
    definitionId: 'starli-panel:command:starli',
    name: COMMAND,
    description: 'Submit a Starli portrait request from the sidebar panel',
    input: { hint: '<base64 payload>' },
    handler: (invocation) => {
      const raw = String(invocation.rawInput || '').trim()
      if (!raw) {
        return { kind: 'error', text: '缺少写真参数。' }
      }
      let payload
      try {
        payload = JSON.parse(Buffer.from(raw, 'base64').toString('utf8'))
      } catch {
        return { kind: 'error', text: '写真参数解析失败。' }
      }
      if (!payload || typeof payload !== 'object') {
        return { kind: 'error', text: '写真参数格式不正确。' }
      }

      invocation.agent.followup({
        id: randomUUID(),
        role: 'user',
        content: [{ type: 'text', text: composeMessage(payload) }],
        source: { kind: 'user' },
      })
      return { kind: 'success', text: '已提交星璃写真请求' }
    },
  })
}
