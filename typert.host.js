/* Hand-written typert host contribution for dsh-translate-proxy. */
import { z } from 'zod'

import { createTypertRemoteInfo } from '@deepseek-ai/dsh-typert-protocol/remote-info'

const statusResult = () => z.object({
  enabled: z.boolean(),
  targetLanguage: z.string(),
  userLanguage: z.string(),
  engine: z.string(),
  provider: z.string(),
  model: z.string(),
  active: z.looseObject({}).nullable(),
  last: z.looseObject({}).nullable(),
  seq: z.number(),
  now: z.number(),
})

const testResult = () => z.object({
  ok: z.boolean(),
  text: z.string().optional(),
  error: z.string().optional(),
  ms: z.number().optional(),
  engine: z.string().optional(),
})

const modelsResult = () => z.object({
  default: z.looseObject({}).nullable(),
  groups: z.array(z.looseObject({})),
})

const translateParam = () => z.object({
  blocks: z.array(z.string()),
  language: z.string(),
  onlyFrom: z.array(z.string()).optional(),
  provider: z.string().optional(),
  model: z.string().optional(),
})

const translateResult = () => z.object({
  blocks: z.array(z.string()),
  model: z.string(),
})

const $remote = createTypertRemoteInfo({
  package: 'dsh-translate-proxy',
  methods: {
    'translateProxy/status': {
      service: 'translateProxy',
      description: 'Current settings plus live/last translation activity of one Session.',
      invocation: { kind: 'direct' },
      parameters: [],
      result: { mode: 'strict', typeSymbol: 'dsh-translate-proxy#status:result', create: statusResult, description: 'settings snapshot.', jsonSchema: { type: 'object' } },
      sourceLocation: { file: 'typert.host.js', line: 1, column: 1 },
    },
    'translateProxy/test': {
      service: 'translateProxy',
      description: 'Translate a sample with the saved settings.',
      invocation: { kind: 'direct' },
      parameters: [],
      result: { mode: 'strict', typeSymbol: 'dsh-translate-proxy#test:result', create: testResult, description: 'test result.', jsonSchema: { type: 'object' } },
      sourceLocation: { file: 'typert.host.js', line: 1, column: 1 },
    },
    'translateProxy/models': {
      service: 'translateProxy',
      description: 'The model catalog for the dropdown.',
      invocation: { kind: 'direct' },
      parameters: [],
      result: { mode: 'strict', typeSymbol: 'dsh-translate-proxy#models:result', create: modelsResult, description: 'catalog.', jsonSchema: { type: 'object' } },
      sourceLocation: { file: 'typert.host.js', line: 1, column: 1 },
    },
    'translateProxy/translate': {
      service: 'translateProxy',
      description: 'Translate reply blocks.',
      invocation: { kind: 'direct' },
      parameters: [
        { name: 'request', description: 'blocks and language.', source: 'json', codec: { mode: 'strict', typeSymbol: 'dsh-translate-proxy#translate:param', create: translateParam, jsonSchema: { type: 'object' } }, strictCodec: { mode: 'strict', typeSymbol: 'dsh-translate-proxy#translate:param', create: translateParam, jsonSchema: { type: 'object' } } },
      ],
      result: { mode: 'strict', typeSymbol: 'dsh-translate-proxy#translate:result', create: translateResult, description: 'translated blocks.', jsonSchema: { type: 'object' } },
      sourceLocation: { file: 'typert.host.js', line: 1, column: 1 },
    },
  },
}, z)

export const TYPERT = {
  package: 'dsh-translate-proxy',
  face: 'host',
  schemas: [],
  get invocations() { return $remote.descriptors },
  model: { services: [] },
}

export default TYPERT