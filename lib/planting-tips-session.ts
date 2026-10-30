export const PLANTING_TIPS_LOGIN_COOKIE = 'agm_tips_login'
export const PLANTING_TIPS_DISMISSED_COOKIE = 'agm_tips_dismissed'

export function shouldShowPlantingTips(loginMarker: string | null, dismissedMarker: string | null): boolean {
  return !loginMarker || loginMarker !== dismissedMarker
}
