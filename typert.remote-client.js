/* Hand-written typert client remote spec for dsh-translate-proxy. */
import { z } from 'zod'

import { createTypertRemoteInfo } from '@deepseek-ai/dsh-typert-protocol/remote-info'

const statusResult = () => z.looseObject({})
const testResult = () => z.looseObject({})
const modelsResult = () => z.looseObject({})
const translateParam = () => z.looseObject({ blocks: z.array(z.string()), language: z.string() })
const translateResult = () => z.looseObject({ blocks: z.array(z.string()), model: z.string() })

const $remote = createTypertRemoteInfo({
  package: 'dsh-translate-proxy',
  methods: {
    'translateProxy/status': {
      service: 'translateProxy',
      description: 'Current settings plus activity.',
      invocation: { kind: 'direct' },
      parameters: [],
      result: { mode: 'strict', typeSymbol: 'dsh-translate-proxy#status:result', create: statusResult, description: 'settings snapshot.', jsonSchema: { type: 'object' } },
      sourceLocation: { file: 'typert.remote-client.js', line: 1, column: 1 },
    },
    'translateProxy/test': {
      service: 'translateProxy',
      description: 'Translate a sample.',
      invocation: { kind: 'direct' },
      parameters: [],
      result: { mode: 'strict', typeSymbol: 'dsh-translate-proxy#test:result', create: testResult, description: 'test result.', jsonSchema: { type: 'object' } },
      sourceLocation: { file: 'typert.remote-client.js', line: 1, column: 1 },
    },
    'translateProxy/models': {
      service: 'translateProxy',
      description: 'The model catalog.',
      invocation: { kind: 'direct' },
      parameters: [],
      result: { mode: 'strict', typeSymbol: 'dsh-translate-proxy#models:result', create: modelsResult, description: 'catalog.', jsonSchema: { type: 'object' } },
      sourceLocation: { file: 'typert.remote-client.js', line: 1, column: 1 },
    },
    'translateProxy/translate': {
      service: 'translateProxy',
      description: 'Translate reply blocks.',
      invocation: { kind: 'direct' },
      parameters: [
        { name: 'request', description: 'blocks and language.', source: 'json', codec: { mode: 'strict', typeSymbol: 'dsh-translate-proxy#translate:param', create: translateParam, jsonSchema: { type: 'object' } }, strictCodec: { mode: 'strict', typeSymbol: 'dsh-translate-proxy#translate:param', create: translateParam, jsonSchema: { type: 'object' } } },
      ],
      result: { mode: 'strict', typeSymbol: 'dsh-translate-proxy#translate:result', create: translateResult, description: 'translated blocks.', jsonSchema: { type: 'object' } },
      sourceLocation: { file: 'typert.remote-client.js', line: 1, column: 1 },
    },
  },
}, z)

export const TYPERT_REMOTE = $remote

export default TYPERT_REMOTE