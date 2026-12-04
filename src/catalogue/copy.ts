/**
 * Every English-only tool's long copy, in one map.
 *
 * FOR THE PRERENDERER AND TESTS ONLY. Importing this from client code would
 * pull every tool's FAQ and article into that chunk; a tool page imports its
 * own ./<key>/copy.ts instead. Typed against the registry, so a tool with no
 * copy fails the typecheck.
 */
import type { EnglishToolKey } from './registry';
import type { ToolCopy } from './types';
import pdfToText from './pdf-to-text/copy';
import base64 from './base64/copy';
import urlEncoder from './url-encoder/copy';
import htmlEntities from './html-entities/copy';
import hexEncoder from './hex-encoder/copy';
import base32Encoder from './base32-encoder/copy';
import unicodeConverter from './unicode-converter/copy';
import compoundInterest from './compound-interest/copy';
import gradientGenerator from './gradient-generator/copy';
import subnetCalculator from './subnet-calculator/copy';
import cidrSplitter from './cidr-splitter/copy';
import ipRangeToCidr from './ip-range-to-cidr/copy';
import ipv6Calculator from './ipv6-calculator/copy';
import ipConverter from './ip-converter/copy';
import numberBaseConverter from './number-base-converter/copy';
import timestampConverter from './timestamp-converter/copy';
import cronHelper from './cron-helper/copy';
import semverCalculator from './semver-calculator/copy';
import chmodCalculator from './chmod-calculator/copy';
import urlParser from './url-parser/copy';
import queryStringParser from './query-string-parser/copy';
import queryStringBuilder from './query-string-builder/copy';
import userAgent from './user-agent/copy';
import mimeLookup from './mime-lookup/copy';
import httpStatus from './http-status/copy';
import httpHeadersReference from './http-headers-reference/copy';
import asciiTable from './ascii-table/copy';
import gitCommands from './git-commands/copy';
import regexLibrary from './regex-library/copy';
import hashGenerator from './hash-generator/copy';
import fileHash from './file-hash/copy';
import jwtDecoder from './jwt-decoder/copy';
import jwtGenerator from './jwt-generator/copy';
import totpGenerator from './totp-generator/copy';
import rsaKeyGenerator from './rsa-key-generator/copy';
import keyPairGenerator from './key-pair-generator/copy';
import sshKeyGenerator from './ssh-key-generator/copy';
import requestCodeGenerator from './request-code-generator/copy';
import curlConverter from './curl-converter/copy';
import httpClient from './http-client/copy';
import htmlPlayground from './html-playground/copy';
import javascriptPlayground from './javascript-playground/copy';
import htmlToPdf from './html-to-pdf/copy';
import uuidGenerator from './uuid-generator/copy';
import nanoidGenerator from './nanoid-generator/copy';
import randomString from './random-string/copy';
import mockJson from './mock-json/copy';
import gitignoreGenerator from './gitignore-generator/copy';
import gitBranchName from './git-branch-name/copy';
import conventionalCommit from './conventional-commit/copy';
import imageToBase64 from './image-to-base64/copy';
import loanCalculator from './loan-calculator/copy';
import regexTester from './regex-tester/copy';
import hexViewer from './hex-viewer/copy';
import sqlInsertGenerator from './sql-insert-generator/copy';
import cssMinifier from './css-minifier/copy';
import htmlMinifier from './html-minifier/copy';
import htmlFormatter from './html-formatter/copy';
import sqlFormatter from './sql-formatter/copy';
import sqlMinifier from './sql-minifier/copy';
import xmlFormatter from './xml-formatter/copy';
import xmlValidator from './xml-validator/copy';
import yamlFormatter from './yaml-formatter/copy';

import caseConverter from './case-converter/copy';
import slugGenerator from './slug-generator/copy';
import rot13 from './rot13/copy';
import morseCode from './morse-code/copy';
import regexEscape from './regex-escape/copy';
import whitespaceVisualizer from './whitespace-visualizer/copy';
import unicodeInspector from './unicode-inspector/copy';
import urlCleaner from './url-cleaner/copy';
import sqlInClause from './sql-in-clause/copy';
import diffChecker from './diff-checker/copy';
export const ENGLISH_COPY: Record<EnglishToolKey, ToolCopy> = {
  'pdf-to-text': pdfToText,
  base64,
  'url-encoder': urlEncoder,
  'html-entities': htmlEntities,
  'hex-encoder': hexEncoder,
  'base32-encoder': base32Encoder,
  'unicode-converter': unicodeConverter,
  'compound-interest': compoundInterest,
  'gradient-generator': gradientGenerator,
  'subnet-calculator': subnetCalculator,
  'cidr-splitter': cidrSplitter,
  'ip-range-to-cidr': ipRangeToCidr,
  'ipv6-calculator': ipv6Calculator,
  'ip-converter': ipConverter,
  'number-base-converter': numberBaseConverter,
  'timestamp-converter': timestampConverter,
  'cron-helper': cronHelper,
  'semver-calculator': semverCalculator,
  'chmod-calculator': chmodCalculator,
  'url-parser': urlParser,
  'query-string-parser': queryStringParser,
  'query-string-builder': queryStringBuilder,
  'user-agent': userAgent,
  'mime-lookup': mimeLookup,
  'http-status': httpStatus,
  'http-headers-reference': httpHeadersReference,
  'ascii-table': asciiTable,
  'git-commands': gitCommands,
  'regex-library': regexLibrary,
  'hash-generator': hashGenerator,
  'file-hash': fileHash,
  'jwt-decoder': jwtDecoder,
  'jwt-generator': jwtGenerator,
  'totp-generator': totpGenerator,
  'rsa-key-generator': rsaKeyGenerator,
  'key-pair-generator': keyPairGenerator,
  'ssh-key-generator': sshKeyGenerator,
  'request-code-generator': requestCodeGenerator,
  'curl-converter': curlConverter,
  'http-client': httpClient,
  'html-playground': htmlPlayground,
  'javascript-playground': javascriptPlayground,
  'html-to-pdf': htmlToPdf,
  'uuid-generator': uuidGenerator,
  'nanoid-generator': nanoidGenerator,
  'random-string': randomString,
  'mock-json': mockJson,
  'gitignore-generator': gitignoreGenerator,
  'git-branch-name': gitBranchName,
  'conventional-commit': conventionalCommit,
  'image-to-base64': imageToBase64,
  'loan-calculator': loanCalculator,
  'regex-tester': regexTester,
  'hex-viewer': hexViewer,
  'sql-insert-generator': sqlInsertGenerator,
  'css-minifier': cssMinifier,
  'html-minifier': htmlMinifier,
  'html-formatter': htmlFormatter,
  'sql-formatter': sqlFormatter,
  'sql-minifier': sqlMinifier,
  'xml-formatter': xmlFormatter,
  'xml-validator': xmlValidator,
  'yaml-formatter': yamlFormatter,
  'case-converter': caseConverter,
  'slug-generator': slugGenerator,
  rot13,
  'morse-code': morseCode,
  'regex-escape': regexEscape,
  'whitespace-visualizer': whitespaceVisualizer,
  'unicode-inspector': unicodeInspector,
  'url-cleaner': urlCleaner,
  'sql-in-clause': sqlInClause,
  'diff-checker': diffChecker,
};
