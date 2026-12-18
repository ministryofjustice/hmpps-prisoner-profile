import type CaseLoad from '@ministryofjustice/hmpps-connect-dps-components/dist/types/CaseLoad'

export const mockCaseLoad = (
  caseLoadId: string,
  description: string = caseLoadId,
  currentlyActive = true,
): CaseLoad => ({
  caseLoadId,
  description,
  type: 'INST',
  caseloadFunction: 'GENERAL',
  currentlyActive,
})

export const CaseLoadsDummyDataA: CaseLoad[] = [mockCaseLoad('MDI', 'Moorland (HMP & YOI)')]

export const CaseLoadsDummyDataB: CaseLoad[] = [
  mockCaseLoad('BAI', 'Belmarsh (HMP)'),
  mockCaseLoad('BLI', 'Bristol (HMP & YOI)', false),
]
