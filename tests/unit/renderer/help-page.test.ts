/**
 * @vitest-environment happy-dom
 */
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { expect, it, vi } from 'vitest'
import { HelpPage } from '../../../src/renderer/src/pages/help'

it('explains the available thinking choices without offering unsupported JSON presets', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const container = document.createElement('div')
  document.body.appendChild(container)
  const root = createRoot(container)
  try {
    await act(async () => {
      root.render(
        React.createElement(
          MemoryRouter,
          { initialEntries: ['/help?tab=thinking'] },
          React.createElement(HelpPage)
        )
      )
    })
    const panel = container.querySelector('[role="tabpanel"][data-state="active"]')
    expect(panel?.textContent).toContain('OpenAI / 相容 Chat Completions')
    expect(panel?.textContent).toContain('自動處理（推薦）')
    expect(panel?.textContent).toContain('不傳送 thinking 引數')
    expect(panel?.textContent).toContain('OpenAI Responses')
    expect(panel?.textContent).not.toMatch(/自訂請求參數|reasoning_effort|budget_tokens|thinkingBudget/)
    expect(panel?.querySelector('button')).toBeNull()
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})
