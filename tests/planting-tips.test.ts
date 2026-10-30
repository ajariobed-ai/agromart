import { describe, expect, it } from 'vitest'
import { NIGERIAN_STATES } from '@/lib/nigeria-states'
import {
  getAgroZoneForState,
  getInitialPlantingTipIndex,
  getNigeriaMonth,
  getPlantingAdvice,
  PLANTING_TIPS,
} from '@/lib/planting-tips'
import { shouldShowPlantingTips } from '@/lib/planting-tips-session'

describe('farmer planting-season guidance', () => {
  it('maps every profile state to its predominant ecological zone', () => {
    for (const state of NIGERIAN_STATES) expect(getAgroZoneForState(state)).not.toBeNull()
    expect(getAgroZoneForState('unknown state')).toBeNull()
    expect(getAgroZoneForState('fct (abuja)')).toBe('derived_savanna')
  })

  it('selects crop-specific in-season and preparation guidance', () => {
    expect(getPlantingAdvice('rice', 'humid_forest', 3)?.inWindow).toBe(true)
    expect(getPlantingAdvice('rice', 'northern_guinea_savanna', 3)?.inWindow).toBe(false)
    expect(getPlantingAdvice('rice', 'northern_guinea_savanna', 3)?.nextMonth).toBe('May')
    expect(getPlantingAdvice('cowpea', 'sahel_savanna', 6)?.inWindow).toBe(true)
    expect(getPlantingAdvice('maize', null, 10)?.inWindow).toBeNull()
  })

  it('provides sourced guidance for all seven selected crops', () => {
    expect(PLANTING_TIPS).toHaveLength(7)
    for (const crop of PLANTING_TIPS) {
      expect(crop.preparationTip.length).toBeGreaterThan(20)
      expect(crop.inSeasonTip.length).toBeGreaterThan(20)
      expect(crop.sources.length).toBeGreaterThanOrEqual(2)
      expect(crop.sources.every((source) => source.href.startsWith('https://'))).toBe(true)
    }
  })

  it('uses the current month in Lagos time', () => {
    expect(getNigeriaMonth(new Date('2026-10-31T23:30:00.000Z'))).toBe(11)
  })

  it('starts with a crop in its planting window and falls back to maize', () => {
    const index = getInitialPlantingTipIndex('sahel_savanna', 6)
    expect(getPlantingAdvice(PLANTING_TIPS[index].id, 'sahel_savanna', 6)?.inWindow).toBe(true)
    expect(PLANTING_TIPS[getInitialPlantingTipIndex('humid_forest', 12)].id).toBe('maize')
  })

  it('shows tips until the current login marker has been dismissed', () => {
    expect(shouldShowPlantingTips(null, null)).toBe(true)
    expect(shouldShowPlantingTips('login-a', null)).toBe(true)
    expect(shouldShowPlantingTips('login-a', 'login-a')).toBe(false)
    expect(shouldShowPlantingTips('login-b', 'login-a')).toBe(true)
  })
})
