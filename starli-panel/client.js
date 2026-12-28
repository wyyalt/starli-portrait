/* Browser half: the sidebar entry and the Starli portrait form. */
window.__ModuleLoader__.load({
  id: 'starli-panel',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const NS = 'starliPanel'
    const PANEL_ID = 'starli'

    const THEMES = [
      '经典星光写真', '云阙天宫', '远古战场', '星河漫游', '风雪归人',
      '月下寒潭', '琉璃冰宫', '幽林萤梦', '沧海听潮', '古殿遗梦',
      '花雨旧庭', '灯河夜渡', '天镜孤旅', '风铃木屋', '星尘湾·等风', '随机',
    ]
    const MOODS = [
      '清冷自持', '灵动俏皮', '含羞心动', '神秘沉静', '明朗开心', '温柔治愈',
      '怅然怀念', '坚定无畏', '孤独疏离', '惊叹好奇', '释然宁静',
    ]
    const FRAMINGS = ['由星璃推荐', '特写', '近景半身', '中景', '全身', '环境远景']
    const CUSTOM_MOOD = '由你搭配'

    const dict = {
      zh: {
        panel: '星璃写真',
        title: '选好场景与情绪，星璃就来拍',
        subtitle: '每张写真都以两张原始参考图锁定星璃的容貌与画风。选好后按下发送，生成需要几分钟。',
        workspace: '工作区', noWorkspace: '没有工作区',
        session: '会话', newSession: '新建会话（所选工作区）',
        scene: '选择场景', sceneHint: '十五个写真主题，也可以自定义或组合',
        mood: '选择情绪', moodHint: '十一种情绪，也可以自定义',
        framing: '景别与补充', framingHint: '推荐景别由星璃根据主题和情绪决定，并说明理由',
        randomScene: '随机', customMood: '自定义 / 由你搭配',
        customThemePlaceholder: '自定义主题，或留空使用已选主题',
        customPlaceholder: '写下想要的情绪，或留空由星璃搭配',
        extraPlaceholder: '例如：手里轻扶一枝银白花枝，不要蝴蝶',
        summary: '本次写真方案', send: '发送', sending: '发送中…',
        sent: '已发送到会话，请在提示词确认后再生成',
        fail: '发送失败', noSession: '没有可用会话，请先新建一个会话',
        unknownCommand: '命令未注册', viewConversation: '查看会话',
      },
      en: {
        panel: 'Starli Portrait',
        title: 'Pick a scene and a mood, and Starli will pose',
        subtitle: 'Two original reference images lock in Starli’s face and art style. Generation takes a few minutes.',
        workspace: 'Workspace', noWorkspace: 'No workspace',
        session: 'Session', newSession: 'New session (selected workspace)',
        scene: 'Scene', sceneHint: '15 portrait themes, or write your own',
        mood: 'Mood', moodHint: '11 moods, or write your own',
        framing: 'Framing & notes', framingHint: 'Recommended framing is chosen from the theme and mood, with a reason',
        randomScene: 'Random', customMood: 'Custom / your pick',
        customThemePlaceholder: 'Custom theme, or leave blank to use the selected one',
        customPlaceholder: 'Describe the mood, or leave blank for Starli to choose',
        extraPlaceholder: 'e.g. holding a silver-white branch, no butterflies',
        summary: 'This portrait', send: 'Send', sending: 'Sending…',
        sent: 'Sent to the conversation — confirm the prompt before generating',
        fail: 'Send failed', noSession: 'No session available; create one first',
        unknownCommand: 'Command not registered', viewConversation: 'Open conversation',
      },
    }

    // Real host aliases from dsh-client-ui-theme; literal fallbacks only when absent.
    const color = {
      text: 'var(--dsw-alias-label-primary, #1c1f2b)',
      muted: 'var(--dsw-alias-label-secondary, #646a80)',
      bg: 'var(--dsw-alias-bg-base, transparent)',
      surface: 'var(--dsw-alias-bg-layer-1, rgba(255,255,255,.6))',
      border: 'var(--dsw-alias-border-l2, rgba(0,0,0,.1))',
      brand: 'var(--dsw-alias-brand-primary, #4176e6)',
      onBrand: 'var(--dsw-alias-label-on-color, #fff)',
    }

    const formState = {
      theme: THEMES[0], mood: '', moodText: '', themeText: '',
      framing: FRAMINGS[0], extra: '', status: '', sessionId: '', workspaceId: '', newSession: false,
    }

    function StarIcon({ size = 18, active }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', 'aria-hidden': 'true',
        style: { display: 'block', color: active ? color.brand : color.muted },
      }, h('path', {
        fill: 'currentColor',
        d: 'M12 2.5l1.9 5.6 5.6 1.9-5.6 1.9-1.9 5.6-1.9-5.6L4.5 10l5.6-1.9L12 2.5zm6.5 12.5l1 2.6 2.6 1-2.6 1-1 2.6-1-2.6-2.6-1 2.6-1 1-2.6z',
      }))
    }

    function toBase64Utf8(text) {
      const bytes = new TextEncoder().encode(text)
      let binary = ''
      for (const b of bytes) binary += String.fromCharCode(b)
      return btoa(binary)
    }

    function Card({ label, selected, onClick, width }) {
      return h('button', {
        type: 'button', onClick, 'aria-pressed': !!selected,
        style: {
          textAlign: 'left', minHeight: 54, padding: '10px 12px', borderRadius: 12,
          boxSizing: 'border-box', width: width || '100%', flex: width ? '0 0 auto' : undefined,
          border: `1px solid ${selected ? color.brand : color.border}`,
          boxShadow: selected ? `inset 0 0 0 1px ${color.brand}` : 'none',
          background: selected ? 'rgba(65,118,230,.12)' : color.surface,
          color: color.text, cursor: 'pointer', fontSize: 13, lineHeight: 1.35,
        },
      }, label)
    }

    function Section({ title, hint, children }) {
      return h('section', { style: { marginBottom: 22 } },
        h('h3', { style: { fontSize: 15, margin: '0 0 2px', color: color.text } }, title),
        h('p', { style: { fontSize: 12, margin: '0 0 10px', color: color.muted } }, hint),
        children,
      )
    }

    const inputStyle = {
      width: '100%', boxSizing: 'border-box', marginTop: 10, padding: '10px 12px',
      borderRadius: 10, border: `1px solid ${color.border}`,
      background: color.surface, color: color.text, fontSize: 13,
    }

    function Panel({ t, ctx }) {
      const [theme, setTheme] = React.useState(formState.theme)
      const [themeText, setThemeText] = React.useState(formState.themeText)
      const [mood, setMood] = React.useState(formState.mood)
      const [moodText, setMoodText] = React.useState(formState.moodText)
      const [framing, setFraming] = React.useState(formState.framing)
      const [extra, setExtra] = React.useState(formState.extra)
      const [status, setStatus] = React.useState(formState.status)
      const [workspaceId, setWorkspaceId] = React.useState(formState.workspaceId)
      const [sessionId, setSessionId] = React.useState(formState.sessionId)
      const [newSession, setNewSession] = React.useState(formState.newSession)
      const [workspaces, setWorkspaces] = React.useState([])
      const [sessions, setSessions] = React.useState([])
      const [busy, setBusy] = React.useState(false)

      React.useEffect(() => {
        Object.assign(formState, { theme, themeText, mood, moodText, framing, extra, status, sessionId, workspaceId, newSession })
      }, [theme, themeText, mood, moodText, framing, extra, status, sessionId, workspaceId, newSession])

      React.useEffect(() => {
        let live = true
        const refresh = () => {
          if (!live) return
          const wsnap = ctx.workspaces.list.getSnapshot()
          const wsItems = (wsnap && wsnap.items) || []
          setWorkspaces(wsItems)
          setWorkspaceId(current => wsItems.some(w => w.workspaceId === current) ? current
            : (formState.workspaceId && wsItems.some(w => w.workspaceId === formState.workspaceId) ? formState.workspaceId : (wsItems[0] && wsItems[0].workspaceId) || ''))
          const snap = ctx.sessions.list.getSnapshot()
          const ids = (snap && snap.ids) || []
          const byId = (snap && snap.byId) || {}
          setSessions(ids.map(id => {
            const row = byId[id] || {}
            return { id, title: row.displayTitle || id, cwd: row.cwd || '' }
          }))
        }
        refresh()
        ctx.sessions.refresh().catch(() => {})
        const disposeSessions = ctx.sessions.list.subscribe(refresh)
        const disposeWorkspaces = ctx.workspaces.list.subscribe(refresh)
        return () => { live = false; disposeSessions && disposeSessions(); disposeWorkspaces && disposeWorkspaces() }
      }, [ctx])

      const selectedWorkspace = workspaces.find(w => w.workspaceId === workspaceId)
      const workspaceSessions = selectedWorkspace
        ? sessions.filter(s => selectedWorkspace.sessionIds.includes(s.id) || (s.cwd && s.cwd === selectedWorkspace.path))
        : sessions
      const effectiveSessionId = workspaceSessions.some(s => s.id === sessionId) ? sessionId
        : ((workspaceSessions[0] && workspaceSessions[0].id) || '')

      async function send() {
        setBusy(true)
        setStatus('')
        try {
          let target
          const createOpts = workspaceId ? { workspaceId } : {}
          if (newSession) {
            target = await ctx.sessions.create(createOpts)
            if (target) {
              const snap = ctx.sessions.list.getSnapshot()
              const row = (snap && snap.byId && snap.byId[target]) || {}
              setSessions(prev => [...prev.filter(item => item.id !== target), {
                id: target, title: row.displayTitle || target,
                cwd: row.cwd || (selectedWorkspace && selectedWorkspace.path) || '',
              }])
              setSessionId(target)
            }
          } else {
            target = effectiveSessionId
            if (!target) target = await ctx.sessions.create(createOpts)
            if (target) setSessionId(target)
          }
          if (!target) { setStatus(t('noSession')); return }

          const payload = {
            theme: themeText.trim() || theme,
            mood: moodText.trim() || (mood === CUSTOM_MOOD ? '' : mood),
            framing: framing === FRAMINGS[0] ? '' : framing,
            extra,
          }
          const line = '/starli ' + toBase64Utf8(JSON.stringify(payload))
          const result = await ctx.remote.commands.execute(target, line, [])
          if (!result.ok) { setStatus(`${t('fail')}: ${result.error.message}`); return }
          if (result.value === undefined) { setStatus(t('unknownCommand')); return }
          if (result.value.result && result.value.result.kind === 'error') {
            setStatus(`${t('fail')}: ${result.value.result.text || ''}`)
            return
          }
          setStatus(t('sent'))
        } catch (error) {
          setStatus(`${t('fail')}: ${error && error.message ? error.message : error}`)
        } finally {
          setBusy(false)
        }
      }

      function viewConversation() {
        if (effectiveSessionId) ctx.uiWorkspace.openSession(effectiveSessionId)
        ctx.layout.selectPanel('conversation')
      }

      const summary = [themeText.trim() || theme,
        moodText.trim() || (mood === CUSTOM_MOOD ? t('customMood') : mood) || t('customMood'),
        framing === FRAMINGS[0] ? t('framingHint') : framing].join(' · ')

      return h('div', {
        style: {
          maxWidth: 980, margin: '0 auto', padding: '28px 24px 60px',
          color: color.text, background: color.bg, boxSizing: 'border-box',
        },
      },
        h('div', { style: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 } },
          h(StarIcon, { size: 40, active: true }),
          h('div', null,
            h('h1', { style: { fontSize: 22, margin: 0 } }, t('title')),
            h('p', { style: { fontSize: 13, margin: '6px 0 0', color: color.muted } }, t('subtitle')),
          ),
        ),

        h('div', { style: { fontSize: 12, color: color.muted, marginBottom: 22 } },
          h('div', null, `${t('workspace')} / ${t('session')}`),
          h('div', { style: { display: 'flex', alignItems: 'center', gap: 10, marginTop: 6, flexWrap: 'wrap' } },
            h('select', {
              'aria-label': t('workspace'), value: workspaceId,
              onChange: e => { setWorkspaceId(e.target.value); setSessionId('') },
              style: { ...inputStyle, marginTop: 0, width: 'auto', flex: '1 1 240px' },
            }, workspaces.length
              ? workspaces.map(w => h('option', { key: w.workspaceId, value: w.workspaceId }, w.title))
              : h('option', { value: '' }, t('noWorkspace'))),
            h('select', {
              'aria-label': t('session'), value: effectiveSessionId,
              onChange: e => setSessionId(e.target.value),
              style: { ...inputStyle, marginTop: 0, width: 'auto', flex: '1 1 240px' },
            }, workspaceSessions.length
              ? workspaceSessions.map(row => h('option', { key: row.id, value: row.id }, row.title))
              : h('option', { value: '' }, t('noSession'))),
            h('label', { style: { display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' } },
              h('input', {
                type: 'checkbox', checked: newSession,
                onChange: e => setNewSession(e.target.checked),
                'aria-label': t('newSession'),
              }),
              t('newSession'),
            ),
          ),
        ),

        h(Section, { title: t('scene'), hint: t('sceneHint') },
          h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(165px,1fr))', gap: 10 } },
            THEMES.map(name => h(Card, {
              key: name, label: name, selected: !themeText.trim() && theme === name,
              onClick: () => { setTheme(name); setThemeText('') },
            })),
          ),
          h('input', {
            type: 'text', value: themeText, 'aria-label': t('customThemePlaceholder'),
            placeholder: t('customThemePlaceholder'),
            onChange: e => { setThemeText(e.target.value); setTheme('') },
            style: inputStyle,
          }),
        ),

        h(Section, { title: t('mood'), hint: t('moodHint') },
          h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(165px,1fr))', gap: 10 } },
            MOODS.map(name => h(Card, {
              key: name, label: name, selected: mood === name,
              onClick: () => { setMood(mood === name ? '' : name); setMoodText('') },
            })),
            h(Card, {
              label: t('customMood'), selected: mood === CUSTOM_MOOD,
              onClick: () => { setMood(CUSTOM_MOOD); setMoodText('') },
            }),
          ),
          h('input', {
            type: 'text', value: moodText, 'aria-label': t('customPlaceholder'),
            placeholder: t('customPlaceholder'),
            onChange: e => { setMoodText(e.target.value); if (e.target.value) setMood(CUSTOM_MOOD) },
            style: inputStyle,
          }),
        ),

        h(Section, { title: t('framing'), hint: t('framingHint') },
          h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 8 } },
            FRAMINGS.map(name => h(Card, {
              key: name, label: name, selected: framing === name, width: 124,
              onClick: () => setFraming(name),
            })),
          ),
          h('textarea', {
            value: extra, 'aria-label': t('extraPlaceholder'),
            placeholder: t('extraPlaceholder'), rows: 2,
            onChange: e => setExtra(e.target.value),
            style: { ...inputStyle, resize: 'vertical' },
          }),
        ),

        h('div', {
          style: {
            position: 'sticky', bottom: 0, padding: '14px 0',
            borderTop: `1px solid ${color.border}`, background: color.bg,
            display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap',
          },
        },
          h('div', { style: { fontSize: 12, color: color.muted, flex: '1 1 320px' } },
            `${t('summary')}：${summary}`,
            h('div', { role: 'status', 'aria-live': 'polite', style: { marginTop: 4 } }, status),
          ),
          h('button', {
            type: 'button', onClick: viewConversation,
            style: {
              padding: '10px 16px', minWidth: 110, borderRadius: 999, border: `1px solid ${color.border}`,
              boxSizing: 'border-box', background: color.surface, color: color.text, cursor: 'pointer', fontSize: 14,
            },
          }, t('viewConversation')),
          h('button', {
            type: 'button', disabled: busy, onClick: send,
            style: {
              padding: '10px 22px', minWidth: 96, borderRadius: 999, border: 'none',
              boxSizing: 'border-box', background: color.brand, color: color.onBrand, cursor: busy ? 'default' : 'pointer',
              fontSize: 14, fontWeight: 600, opacity: busy ? 0.7 : 1,
            },
          }, busy ? t('sending') : t('send')),
        ),
      )
    }

    return {
      inject: ['slots', 'locale', 'remote', 'remote.commands', 'sessions', 'workspaces', 'uiWorkspace', 'layout'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, dict), 'starli-panel: locale')
        const t = ctx.locale.bind(NS)
        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist', id: PANEL_ID, order: 40,
          label: () => t('panel'), locale: NS,
        }, StarIcon))
        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main', key: PANEL_ID, locale: NS,
        }, props => h(Panel, { ...props, t, ctx })))
      },
    }
  },
})
