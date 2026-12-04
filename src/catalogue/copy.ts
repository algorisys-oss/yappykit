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
import wordCounter from './word-counter/copy';
import characterCounter from './character-counter/copy';
import sentenceCounter from './sentence-counter/copy';
import paragraphCounter from './paragraph-counter/copy';
import lineCounter from './line-counter/copy';
import readingTime from './reading-time/copy';
import textAnalyzer from './text-analyzer/copy';
import sortLines from './sort-lines/copy';
import removeDuplicateLines from './remove-duplicate-lines/copy';
import removeEmptyLines from './remove-empty-lines/copy';
import removeExtraSpaces from './remove-extra-spaces/copy';
import trimWhitespace from './trim-whitespace/copy';
import reverseLines from './reverse-lines/copy';
import shuffleLines from './shuffle-lines/copy';
import lineNumbers from './line-numbers/copy';
import textCleaner from './text-cleaner/copy';
import extractEmails from './extract-emails/copy';
import extractUrls from './extract-urls/copy';
import extractPhoneNumbers from './extract-phone-numbers/copy';
import extractNumbers from './extract-numbers/copy';
import findReplace from './find-replace/copy';
import duplicateWordFinder from './duplicate-word-finder/copy';
import repeatedPhraseFinder from './repeated-phrase-finder/copy';
import smartQuotes from './smart-quotes/copy';
import fancyToPlainText from './fancy-to-plain-text/copy';
import markdownPreview from './markdown-preview/copy';
import markdownToHtml from './markdown-to-html/copy';
import htmlToMarkdown from './html-to-markdown/copy';
import markdownToc from './markdown-toc/copy';
import markdownLinkExtractor from './markdown-link-extractor/copy';
import markdownFormatter from './markdown-formatter/copy';
import markdownDiff from './markdown-diff/copy';
import stripHtmlTags from './strip-html-tags/copy';
import markdownEditor from './markdown-editor/copy';
import binaryConverter from './binary-converter/copy';
import githubUrlParser from './github-url-parser/copy';
import jsonFormatter from './json-formatter/copy';
import jsonMinifier from './json-minifier/copy';
import jsonValidator from './json-validator/copy';
import jsonEscape from './json-escape/copy';
import jsonUnescape from './json-unescape/copy';
import jsonSortKeys from './json-sort-keys/copy';
import jsonFlatten from './json-flatten/copy';
import jsonUnflatten from './json-unflatten/copy';
import yamlJson from './yaml-json/copy';
import jsonPath from './json-path/copy';
import jsonSchema from './json-schema/copy';
import jsonToTypescript from './json-to-typescript/copy';
import jsonDiff from './json-diff/copy';
import jsonToCsv from './json-to-csv/copy';
import jsonViewer from './json-viewer/copy';
import csvToJson from './csv-to-json/copy';
import csvFormatter from './csv-formatter/copy';
import csvValidator from './csv-validator/copy';
import csvDelimiterConverter from './csv-delimiter-converter/copy';
import csvToTsv from './csv-to-tsv/copy';
import tsvToCsv from './tsv-to-csv/copy';
import csvMergeColumns from './csv-merge-columns/copy';
import csvSplitColumn from './csv-split-column/copy';
import mockCsv from './mock-csv/copy';
import csvAnalyzer from './csv-analyzer/copy';
import csvChart from './csv-chart/copy';
import csvCleaner from './csv-cleaner/copy';
import csvDuplicates from './csv-duplicates/copy';
import csvMissing from './csv-missing/copy';
import csvSortFilter from './csv-sort-filter/copy';
import statisticsCalculator from './statistics-calculator/copy';
import standardDeviation from './standard-deviation/copy';
import percentileCalculator from './percentile-calculator/copy';
import regexMatchExtractor from './regex-match-extractor/copy';
import regexSplitter from './regex-splitter/copy';
import mockDataGenerator from './mock-data-generator/copy';
import passwordGenerator from './password-generator/copy';
import passphraseGenerator from './passphrase-generator/copy';
import pinGenerator from './pin-generator/copy';
import encryptText from './encrypt-text/copy';
import cpcCalculator from './cpc-calculator/copy';
import cpmCalculator from './cpm-calculator/copy';
import ctrCalculator from './ctr-calculator/copy';
import roasCalculator from './roas-calculator/copy';
import conversionRate from './conversion-rate/copy';
import utmBuilder from './utm-builder/copy';
import markupCalculator from './markup-calculator/copy';
import profitMargin from './profit-margin/copy';
import breakEvenCalculator from './break-even-calculator/copy';
import commissionCalculator from './commission-calculator/copy';
import revenueCalculator from './revenue-calculator/copy';
import mortgageCalculator from './mortgage-calculator/copy';
import simpleInterest from './simple-interest/copy';
import roiCalculator from './roi-calculator/copy';
import salaryCalculator from './salary-calculator/copy';
import freelanceRateCalculator from './freelance-rate-calculator/copy';
import vatCalculator from './vat-calculator/copy';
import amountInWords from './amount-in-words/copy';
import octalConverter from './octal-converter/copy';
import browserInfo from './browser-info/copy';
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
  'word-counter': wordCounter,
  'character-counter': characterCounter,
  'sentence-counter': sentenceCounter,
  'paragraph-counter': paragraphCounter,
  'line-counter': lineCounter,
  'reading-time': readingTime,
  'text-analyzer': textAnalyzer,
  'sort-lines': sortLines,
  'remove-duplicate-lines': removeDuplicateLines,
  'remove-empty-lines': removeEmptyLines,
  'remove-extra-spaces': removeExtraSpaces,
  'trim-whitespace': trimWhitespace,
  'reverse-lines': reverseLines,
  'shuffle-lines': shuffleLines,
  'line-numbers': lineNumbers,
  'text-cleaner': textCleaner,
  'extract-emails': extractEmails,
  'extract-urls': extractUrls,
  'extract-phone-numbers': extractPhoneNumbers,
  'extract-numbers': extractNumbers,
  'find-replace': findReplace,
  'duplicate-word-finder': duplicateWordFinder,
  'repeated-phrase-finder': repeatedPhraseFinder,
  'smart-quotes': smartQuotes,
  'fancy-to-plain-text': fancyToPlainText,
  'markdown-preview': markdownPreview,
  'markdown-to-html': markdownToHtml,
  'html-to-markdown': htmlToMarkdown,
  'markdown-toc': markdownToc,
  'markdown-link-extractor': markdownLinkExtractor,
  'markdown-formatter': markdownFormatter,
  'markdown-diff': markdownDiff,
  'strip-html-tags': stripHtmlTags,
  'markdown-editor': markdownEditor,
  'binary-converter': binaryConverter,
  'github-url-parser': githubUrlParser,
  'json-formatter': jsonFormatter,
  'json-minifier': jsonMinifier,
  'json-validator': jsonValidator,
  'json-escape': jsonEscape,
  'json-unescape': jsonUnescape,
  'json-sort-keys': jsonSortKeys,
  'json-flatten': jsonFlatten,
  'json-unflatten': jsonUnflatten,
  'yaml-json': yamlJson,
  'json-path': jsonPath,
  'json-schema': jsonSchema,
  'json-to-typescript': jsonToTypescript,
  'json-diff': jsonDiff,
  'json-to-csv': jsonToCsv,
  'json-viewer': jsonViewer,
  'csv-to-json': csvToJson,
  'csv-formatter': csvFormatter,
  'csv-validator': csvValidator,
  'csv-delimiter-converter': csvDelimiterConverter,
  'csv-to-tsv': csvToTsv,
  'tsv-to-csv': tsvToCsv,
  'csv-merge-columns': csvMergeColumns,
  'csv-split-column': csvSplitColumn,
  'mock-csv': mockCsv,
  'csv-analyzer': csvAnalyzer,
  'csv-chart': csvChart,
  'csv-cleaner': csvCleaner,
  'csv-duplicates': csvDuplicates,
  'csv-missing': csvMissing,
  'csv-sort-filter': csvSortFilter,
  'statistics-calculator': statisticsCalculator,
  'standard-deviation': standardDeviation,
  'percentile-calculator': percentileCalculator,
  'regex-match-extractor': regexMatchExtractor,
  'regex-splitter': regexSplitter,
  'mock-data-generator': mockDataGenerator,
  'password-generator': passwordGenerator,
  'passphrase-generator': passphraseGenerator,
  'pin-generator': pinGenerator,
  'encrypt-text': encryptText,
  'cpc-calculator': cpcCalculator,
  'cpm-calculator': cpmCalculator,
  'ctr-calculator': ctrCalculator,
  'roas-calculator': roasCalculator,
  'conversion-rate': conversionRate,
  'utm-builder': utmBuilder,
  'markup-calculator': markupCalculator,
  'profit-margin': profitMargin,
  'break-even-calculator': breakEvenCalculator,
  'commission-calculator': commissionCalculator,
  'revenue-calculator': revenueCalculator,
  'mortgage-calculator': mortgageCalculator,
  'simple-interest': simpleInterest,
  'roi-calculator': roiCalculator,
  'salary-calculator': salaryCalculator,
  'freelance-rate-calculator': freelanceRateCalculator,
  'vat-calculator': vatCalculator,
  'amount-in-words': amountInWords,
  'octal-converter': octalConverter,
  'browser-info': browserInfo,
};
