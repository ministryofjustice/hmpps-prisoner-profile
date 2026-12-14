import { BadRequest, InternalServerError, NotFound } from 'http-errors'
import { errorHasStatus, getErrorStatus } from './errorHelpers'

describe('Error helpers', () => {
  const errorWithStatus = {
    status: 404,
  }

  const errorWithResponseStatus = {
    responseStatus: 500,
  }

  const errorWithNeither = {}

  describe('getErrorStatus', () => {
    it.each([
      ['Error with status', errorWithStatus, 404],
      ['Error with responseStatus', errorWithResponseStatus, 500],
      ['BadRequest', new BadRequest(), 400],
      ['NotFound', new NotFound(), 404],
      ['NotFound with custom message', new NotFound('prisoner number not found'), 404],
      ['InternalServerError', new InternalServerError(), 500],
      ['Error with neither', errorWithNeither, undefined],
      ['Generic Error', new Error('problem'), undefined],
      ['undefined', undefined, undefined],
      ['null', null, undefined],
    ])('Gets the correct error code: %s', (_, err, expected) => {
      expect(getErrorStatus(err)).toEqual(expected)
    })
  })

  describe('errorHasStatus', () => {
    it.each([
      ['Error with status: true', errorWithStatus, 404, true],
      ['Error with status: false', errorWithStatus, 500, false],
      ['Error with responseStatus: true', errorWithResponseStatus, 500, true],
      ['Error with responseStatus: false', errorWithResponseStatus, 404, false],
      ['BadRequest has status 400', new BadRequest(), 400, true],
      ['NotFound has status 404', new NotFound(), 404, true],
      ['InternalServerError does not have status 404', new InternalServerError(), 404, false],
      ['Error with neither', errorWithNeither, 400, false],
      ['Generic Error', new Error('problem'), 400, false],
      ['undefined', undefined, 400, false],
      ['null', null, 400, false],
    ])('Checks error code: %s', (_, err, status, expected) => {
      expect(errorHasStatus(err, status)).toBe(expected)
    })

    it('Checks error code against a list', () => {
      expect(errorHasStatus(new NotFound(), 400, 404)).toBe(true)
      expect(errorHasStatus(new InternalServerError(), 400, 404)).toBe(false)
    })
  })
})
