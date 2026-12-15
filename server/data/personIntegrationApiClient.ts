import { Readable } from 'node:stream'
import CircuitBreaker from 'opossum'
import RestClient, { Request } from './restClient'
import {
  AddIdentifierRequestDto,
  AddressRequestDto,
  AddressResponseDto,
  ContactsRequestDto,
  ContactsResponseDto,
  CorePersonPhysicalAttributesDto,
  CorePersonPhysicalAttributesRequest,
  CorePersonRecordReferenceDataCodeDto,
  CorePersonRecordReferenceDataDomain,
  DistinguishingMarkRequest,
  ImageSource,
  MilitaryRecord,
  PersonIntegrationApiClient,
  PersonIntegrationDistinguishingMark,
  PrisonerProfileSummary,
  PseudonymRequestDto,
  PseudonymResponseDto,
  UpdateIdentifierRequestDto,
} from './interfaces/personIntegrationApi/personIntegrationApiClient'
import config from '../config'
import MulterFile from '../controllers/interfaces/MulterFile'
import { handleNomisLockedError } from '../utils/nomisLockedError'

export default class PersonIntegrationApiRestClient extends RestClient implements PersonIntegrationApiClient {
  constructor(token: string, circuitBreaker?: CircuitBreaker<[Request<unknown, unknown>, string], unknown>) {
    super('Person Integration API', config.apis.personIntegrationApi, token, circuitBreaker)
  }

  getPrisonerProfileSummary(prisonerNumber: string): Promise<PrisonerProfileSummary> {
    return this.get({ path: `/v2/person/${prisonerNumber}` }, this.token)
  }

  updateBirthPlace(prisonerNumber: string, birthPlace: string): Promise<void> {
    return handleNomisLockedError(() => this.updateCorePersonRecord(prisonerNumber, 'BIRTHPLACE', birthPlace))
  }

  updateNationality(prisonerNumber: string, nationality: string, otherNationalities: string): Promise<void> {
    const request = {
      path: `/v2/person/${prisonerNumber}/nationality`,
      data: { nationality, otherNationalities },
    }

    return handleNomisLockedError(() => this.put(request, this.token))
  }

  updateCountryOfBirth(prisonerNumber: string, countryOfBirth: string): Promise<void> {
    return handleNomisLockedError(() => this.updateCorePersonRecord(prisonerNumber, 'COUNTRY_OF_BIRTH', countryOfBirth))
  }

  updateReligion(prisonerNumber: string, religionCode: string, reasonForChange?: string): Promise<void> {
    const request = {
      path: `/v2/person/${prisonerNumber}/religion`,
      data: { religionCode, reasonForChange },
    }

    return handleNomisLockedError(() => this.put(request, this.token))
  }

  updateSexualOrientation(prisonerNumber: string, sexualOrientation: string): Promise<void> {
    return handleNomisLockedError(() =>
      this.updateCorePersonRecord(prisonerNumber, 'SEXUAL_ORIENTATION', sexualOrientation),
    )
  }

  getReferenceDataCodes(domain: CorePersonRecordReferenceDataDomain): Promise<CorePersonRecordReferenceDataCodeDto[]> {
    const request = { path: `/v2/reference-data/domain/${domain}/codes` }

    return this.get(request, this.token)
  }

  getMilitaryRecords(prisonerNumber: string): Promise<MilitaryRecord[]> {
    const request = { path: `/v2/person/${prisonerNumber}/military-records` }

    return this.get(request, this.token)
  }

  updateMilitaryRecord(prisonerNumber: string, militarySeq: number, militaryRecord: MilitaryRecord): Promise<void> {
    const request = {
      path: `/v2/person/${prisonerNumber}/military-records`,
      query: { militarySeq },
      data: militaryRecord,
    }

    return handleNomisLockedError(() => this.put(request, this.token))
  }

  createMilitaryRecord(prisonerNumber: string, militaryRecord: MilitaryRecord): Promise<void> {
    const request = {
      path: `/v2/person/${prisonerNumber}/military-records`,
      data: militaryRecord,
    }

    return handleNomisLockedError(() => this.post(request, this.token))
  }

  async getDistinguishingMark(
    prisonerNumber: string,
    sequenceId: string,
  ): Promise<PersonIntegrationDistinguishingMark> {
    const request = {
      path: `/v2/person/${prisonerNumber}/distinguishing-mark/${prisonerNumber}-${sequenceId}`,
    }

    return this.get(request, this.token)
  }

  async getDistinguishingMarks(prisonerNumber: string): Promise<PersonIntegrationDistinguishingMark[]> {
    const request = {
      path: `/v2/person/${prisonerNumber}/distinguishing-marks`,
    }

    return this.get(request, this.token)
  }

  updateDistinguishingMark(
    prisonerNumber: string,
    sequenceId: string,
    distinguishingMarkRequest: DistinguishingMarkRequest,
  ): Promise<PersonIntegrationDistinguishingMark> {
    const request = {
      path: `/v2/person/${prisonerNumber}/distinguishing-mark/${prisonerNumber}-${sequenceId}`,
      data: distinguishingMarkRequest,
    }

    return handleNomisLockedError(() => this.put(request, this.token))
  }

  createDistinguishingMark(
    prisonerNumber: string,
    distinguishingMarkRequest: DistinguishingMarkRequest,
    image?: MulterFile,
  ): Promise<PersonIntegrationDistinguishingMark> {
    const request = {
      path: `/v2/person/${prisonerNumber}/distinguishing-mark`,
      data: distinguishingMarkRequest,
      files: image ? { file: image } : null,
    }

    return handleNomisLockedError(() => this.postMultipart<PersonIntegrationDistinguishingMark>(request))
  }

  updateDistinguishingMarkImage(photoId: string, image: MulterFile): Promise<PersonIntegrationDistinguishingMark> {
    const placeHolderPrisonNumber = 'AB123CD' // Use real when possible
    const request = {
      path: `/v2/person/${placeHolderPrisonNumber}/distinguishing-mark/image/${photoId}`,
      files: { file: image },
    }

    return handleNomisLockedError(() => this.putMultipart<PersonIntegrationDistinguishingMark>(request))
  }

  addDistinguishingMarkImage(
    prisonerNumber: string,
    sequenceId: string,
    image: MulterFile,
  ): Promise<PersonIntegrationDistinguishingMark> {
    const request = {
      path: `/v2/person/${prisonerNumber}/distinguishing-mark/${prisonerNumber}-${sequenceId}/image`,
      files: { file: image },
    }

    return handleNomisLockedError(() => this.postMultipart<PersonIntegrationDistinguishingMark>(request))
  }

  async getDistinguishingMarkImage(imageId: string): Promise<Readable> {
    const placeHolderPrisonNumber = 'AB123CD' // Use real when possible
    const request = {
      path: `/v2/person/${placeHolderPrisonNumber}/distinguishing-mark/image/${imageId}`,
    }

    return this.stream(request, this.token)
  }

  getPhysicalAttributes(prisonerNumber: string): Promise<CorePersonPhysicalAttributesDto> {
    const request = { path: `/v2/person/${prisonerNumber}/physical-attributes` }
    return this.get(request, this.token)
  }

  updatePhysicalAttributes(
    prisonerNumber: string,
    physicalAttributes: CorePersonPhysicalAttributesRequest,
  ): Promise<void> {
    const request = {
      path: `/v2/person/${prisonerNumber}/physical-attributes`,
      data: physicalAttributes,
    }

    return handleNomisLockedError(() => this.put(request, this.token))
  }

  getPseudonyms(prisonerNumber: string): Promise<PseudonymResponseDto[]> {
    const request = { path: `/v2/person/${prisonerNumber}/pseudonyms` }

    return this.get(request, this.token)
  }

  updatePseudonym(pseudonymId: number, pseudonym: PseudonymRequestDto): Promise<PseudonymResponseDto> {
    const placeHolderPrisonNumber = 'AB123CD' // Use real when possible
    const request = {
      path: `/v2/person/${placeHolderPrisonNumber}/pseudonym/${pseudonymId}`,
      data: pseudonym,
    }

    return handleNomisLockedError(() => this.put(request, this.token))
  }

  createPseudonym(prisonerNumber: string, pseudonym: PseudonymRequestDto): Promise<PseudonymResponseDto> {
    const request = {
      path: `/v2/person/${prisonerNumber}/pseudonym`,
      data: pseudonym,
    }

    return handleNomisLockedError(() => this.post(request, this.token))
  }

  updateIdentityNumber(offenderId: number, seqId: number, requestDto: UpdateIdentifierRequestDto): Promise<void> {
    const placeHolderPrisonNumber = 'AB123CD' // Use real when possible
    const request = {
      path: `/v2/person/${placeHolderPrisonNumber}/identifiers`,
      query: { offenderId, seqId },
      data: requestDto,
    }

    return handleNomisLockedError(() => this.put(request, this.token))
  }

  addIdentityNumbers(prisonerNumber: string, requestDto: AddIdentifierRequestDto[]): Promise<void> {
    const request = {
      path: `/v2/person/${prisonerNumber}/identifiers`,
      data: requestDto,
    }

    return handleNomisLockedError(() => this.post(request, this.token))
  }

  private updateCorePersonRecord(prisonerNumber: string, fieldName: string, value: string): Promise<void> {
    const request = {
      path: `/v2/person/${prisonerNumber}`,
      data: { fieldName, value },
    }

    return handleNomisLockedError(() => this.patch(request, this.token))
  }

  updateProfileImage(
    prisonerNumber: string,
    image: { buffer: Buffer<ArrayBufferLike>; originalname: string },
    imageSource: ImageSource,
  ): Promise<void> {
    const request = {
      path: `/v2/person/${prisonerNumber}/profile-image`,
      data: { imageSource },
      files: { imageFile: image },
    }

    return handleNomisLockedError(() => this.putMultipart<void>(request))
  }

  getAddresses(prisonerNumber: string): Promise<AddressResponseDto[]> {
    const request = { path: `/v2/person/${prisonerNumber}/addresses` }

    return this.get(request, this.token)
  }

  createAddress(prisonerNumber: string, address: AddressRequestDto): Promise<AddressResponseDto> {
    const request = {
      path: `/v2/person/${prisonerNumber}/addresses`,
      data: address,
    }

    return handleNomisLockedError(() => this.post(request, this.token))
  }

  // Global phones/addresses (contacts)
  getContacts(prisonerNumber: string): Promise<ContactsResponseDto[]> {
    const request = { path: `/v2/person/${prisonerNumber}/contacts` }

    return this.get(request, this.token)
  }

  createContact(prisonerNumber: string, request: ContactsRequestDto): Promise<ContactsResponseDto> {
    const requestPayload = {
      path: `/v2/person/${prisonerNumber}/contacts`,
      data: request,
    }

    return handleNomisLockedError(() => this.post(requestPayload, this.token))
  }

  updateContact(prisonerNumber: string, contactId: string, request: ContactsRequestDto): Promise<ContactsResponseDto> {
    const requestPayload = {
      path: `/v2/person/${prisonerNumber}/contacts/${contactId}`,
      data: request,
    }

    return handleNomisLockedError(() => this.put(requestPayload, this.token))
  }
}
