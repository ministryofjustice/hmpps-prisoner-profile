import { type RequestHandler, Router } from 'express'
import { NotFound } from 'http-errors'
import {
  CorePersonRecordPermission,
  PrisonerBasePermission,
  prisonerPermissionsGuard,
} from '@ministryofjustice/hmpps-prison-permissions-lib'
import AddressController from '../controllers/addressController'
import AddressPhoneNumberController from '../controllers/addressPhoneNumberController'
import { Services } from '../services'
import auditPageAccessAttempt from '../middleware/auditPageAccessAttempt'
import { Page } from '../services/interfaces/auditService/page'
import getPrisonerData from '../middleware/getPrisonerDataMiddleware'
import getDuplicatePrisonerData from '../middleware/getDuplicatePrisonerDataMiddleware'
import { featureFlagGuard } from '../middleware/featureFlagGuard'
import { addressContactCaseloadCheckEnabled, editAddressSpecificPhoneNumbersEnabled } from '../utils/featureFlags'
import { highProfilePrisonerGuard } from '../middleware/highProfilePrisonerGuard'
import { isInUsersCaseLoad } from '../utils/utils'
import { PrisonUser } from '../interfaces/HmppsUser'

const addressCaseloadGuard: RequestHandler = (req, res, next) => {
  if (!addressContactCaseloadCheckEnabled()) {
    return next()
  }
  const { prisonId } = req.middleware.prisonerData
  if (isInUsersCaseLoad(prisonId, res.locals.user as PrisonUser)) {
    return next()
  }
  return next(new NotFound('User is not allowed to access this page'))
}

export default function addressRouter(services: Services): Router {
  const router = Router()
  const basePath = '/prisoner/:prisonerNumber'
  const { prisonPermissionsService } = services

  const addressController = new AddressController(services.addressService, services.auditService)
  const addressPhoneNumberController = new AddressPhoneNumberController(services.addressService, services.auditService)

  const addressPhoneNumberMiddleware = [
    featureFlagGuard('Address-specific phone numbers', editAddressSpecificPhoneNumbersEnabled),
    getPrisonerData(services),
    getDuplicatePrisonerData(services),
    prisonerPermissionsGuard(prisonPermissionsService, {
      requestDependentOn: [CorePersonRecordPermission.edit_address],
    }),
  ]

  router.get(
    `${basePath}/addresses/:addressId/add-address-phone-number`,
    auditPageAccessAttempt({ services, page: Page.AddAddressPhoneNumber }),
    ...addressPhoneNumberMiddleware,
    addressPhoneNumberController.display(),
  )

  router.post(
    `${basePath}/addresses/:addressId/add-address-phone-number`,
    auditPageAccessAttempt({ services, page: Page.AddAddressPhoneNumber }),
    ...addressPhoneNumberMiddleware,
    addressPhoneNumberController.submit(),
  )

  router.get(
    `${basePath}/addresses/:addressId/cancel-add-address-phone-number`,
    ...addressPhoneNumberMiddleware,
    addressPhoneNumberController.cancel(),
  )

  router.get(
    `${basePath}/addresses/:addressId/change-address-phone-number/:phoneId`,
    auditPageAccessAttempt({ services, page: Page.EditAddressPhoneNumber }),
    ...addressPhoneNumberMiddleware,
    addressPhoneNumberController.display(),
  )

  router.post(
    `${basePath}/addresses/:addressId/change-address-phone-number/:phoneId`,
    auditPageAccessAttempt({ services, page: Page.EditAddressPhoneNumber }),
    ...addressPhoneNumberMiddleware,
    addressPhoneNumberController.submit(),
  )

  router.get(
    `${basePath}/addresses`,
    auditPageAccessAttempt({ services, page: Page.Addresses }),
    getPrisonerData(services, { minimal: true }),
    getDuplicatePrisonerData(services),
    prisonerPermissionsGuard(prisonPermissionsService, { requestDependentOn: [PrisonerBasePermission.read] }),
    highProfilePrisonerGuard('outside-caseloads'),
    addressCaseloadGuard,
    (req, res) => addressController.displayAddresses(req, res),
  )

  // Not audited or requiring a permission since this just returns publicly accessible data:
  router.get('/api/addresses/find/:query', (req, res) => addressController.findAddressesByFreeTextQuery(req, res))

  return router
}
