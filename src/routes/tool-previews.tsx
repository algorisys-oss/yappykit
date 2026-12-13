import { Show, type JSX } from 'solid-js';
import type { AnyToolKey } from '../i18n/routes';
import {
  CaseConverterPreview,
  DiffCheckerPreview,
  MorseCodePreview,
  RegexEscapePreview,
  Rot13Preview,
  SlugGeneratorPreview,
  SqlInClausePreview,
  UnicodeInspectorPreview,
  UrlCleanerPreview,
  WhitespaceVisualizerPreview,
} from './text-previews';
import { HexViewerPreview, RegexTesterPreview, SqlInsertGeneratorPreview } from './devtool-previews';
import { HtmlPlaygroundPreview, HtmlToPdfPreview, JavascriptPlaygroundPreview } from './playground-previews';
import {
  HashPreview,
  FileHashPreview,
  JwtDecoderPreview,
  JwtGeneratorPreview,
  TotpPreview,
  RsaKeyPreview,
  KeyPairPreview,
  SshKeyPreview,
  UuidPreview,
  NanoidPreview,
  RandomStringPreview,
  MockJsonPreview,
  GitignorePreview,
  BranchNamePreview,
  CommitPreview,
  ImageBase64Preview,
} from './generate-previews';
import { LoanCalculatorPreview } from './calc-previews';
import {
  CssMinifierPreview,
  HtmlFormatterPreview,
  HtmlMinifierPreview,
  SqlFormatterPreview,
  SqlMinifierPreview,
  XmlFormatterPreview,
  XmlValidatorPreview,
  YamlFormatterPreview,
} from './format-previews';
import { RequestCodeGeneratorPreview, CurlConverterPreview, HttpClientPreview } from './request-previews';
import { Preview as WordCounterPreview } from './previews/word-counter';
import { Preview as CharacterCounterPreview } from './previews/character-counter';
import { Preview as SentenceCounterPreview } from './previews/sentence-counter';
import { Preview as ParagraphCounterPreview } from './previews/paragraph-counter';
import { Preview as LineCounterPreview } from './previews/line-counter';
import { Preview as ReadingTimePreview } from './previews/reading-time';
import { Preview as TextAnalyzerPreview } from './previews/text-analyzer';
import { Preview as SortLinesPreview } from './previews/sort-lines';
import { Preview as RemoveDuplicateLinesPreview } from './previews/remove-duplicate-lines';
import { Preview as RemoveEmptyLinesPreview } from './previews/remove-empty-lines';
import { Preview as RemoveExtraSpacesPreview } from './previews/remove-extra-spaces';
import { Preview as TrimWhitespacePreview } from './previews/trim-whitespace';
import { Preview as ReverseLinesPreview } from './previews/reverse-lines';
import { Preview as ShuffleLinesPreview } from './previews/shuffle-lines';
import { Preview as LineNumbersPreview } from './previews/line-numbers';
import { Preview as TextCleanerPreview } from './previews/text-cleaner';
import { Preview as ExtractEmailsPreview } from './previews/extract-emails';
import { Preview as ExtractUrlsPreview } from './previews/extract-urls';
import { Preview as ExtractPhoneNumbersPreview } from './previews/extract-phone-numbers';
import { Preview as ExtractNumbersPreview } from './previews/extract-numbers';
import { Preview as FindReplacePreview } from './previews/find-replace';
import { Preview as DuplicateWordFinderPreview } from './previews/duplicate-word-finder';
import { Preview as RepeatedPhraseFinderPreview } from './previews/repeated-phrase-finder';
import { Preview as SmartQuotesPreview } from './previews/smart-quotes';
import { Preview as FancyToPlainTextPreview } from './previews/fancy-to-plain-text';
import { Preview as MarkdownPreviewPreview } from './previews/markdown-preview';
import { Preview as MarkdownToHtmlPreview } from './previews/markdown-to-html';
import { Preview as HtmlToMarkdownPreview } from './previews/html-to-markdown';
import { Preview as MarkdownTocPreview } from './previews/markdown-toc';
import { Preview as MarkdownLinkExtractorPreview } from './previews/markdown-link-extractor';
import { Preview as MarkdownFormatterPreview } from './previews/markdown-formatter';
import { Preview as MarkdownDiffPreview } from './previews/markdown-diff';
import { Preview as StripHtmlTagsPreview } from './previews/strip-html-tags';
import { Preview as MarkdownEditorPreview } from './previews/markdown-editor';
import { Preview as BinaryConverterPreview } from './previews/binary-converter';
import { Preview as GithubUrlParserPreview } from './previews/github-url-parser';
import { Preview as JsonFormatterPreview } from './previews/json-formatter';
import { Preview as JsonMinifierPreview } from './previews/json-minifier';
import { Preview as JsonValidatorPreview } from './previews/json-validator';
import { Preview as JsonEscapePreview } from './previews/json-escape';
import { Preview as JsonUnescapePreview } from './previews/json-unescape';
import { Preview as JsonSortKeysPreview } from './previews/json-sort-keys';
import { Preview as JsonFlattenPreview } from './previews/json-flatten';
import { Preview as JsonUnflattenPreview } from './previews/json-unflatten';
import { Preview as YamlJsonPreview } from './previews/yaml-json';
import { Preview as JsonPathPreview } from './previews/json-path';
import { Preview as JsonSchemaPreview } from './previews/json-schema';
import { Preview as JsonToTypescriptPreview } from './previews/json-to-typescript';
import { Preview as JsonDiffPreview } from './previews/json-diff';
import { Preview as JsonToCsvPreview } from './previews/json-to-csv';
import { Preview as JsonViewerPreview } from './previews/json-viewer';
import { Preview as CsvToJsonPreview } from './previews/csv-to-json';
import { Preview as CsvFormatterPreview } from './previews/csv-formatter';
import { Preview as CsvValidatorPreview } from './previews/csv-validator';
import { Preview as CsvDelimiterConverterPreview } from './previews/csv-delimiter-converter';
import { Preview as CsvToTsvPreview } from './previews/csv-to-tsv';
import { Preview as TsvToCsvPreview } from './previews/tsv-to-csv';
import { Preview as CsvMergeColumnsPreview } from './previews/csv-merge-columns';
import { Preview as CsvSplitColumnPreview } from './previews/csv-split-column';
import { Preview as MockCsvPreview } from './previews/mock-csv';
import { Preview as CsvAnalyzerPreview } from './previews/csv-analyzer';
import { Preview as CsvChartPreview } from './previews/csv-chart';
import { Preview as CsvCleanerPreview } from './previews/csv-cleaner';
import { Preview as CsvDuplicatesPreview } from './previews/csv-duplicates';
import { Preview as CsvMissingPreview } from './previews/csv-missing';
import { Preview as CsvSortFilterPreview } from './previews/csv-sort-filter';
import { Preview as StatisticsCalculatorPreview } from './previews/statistics-calculator';
import { Preview as StandardDeviationPreview } from './previews/standard-deviation';
import { Preview as PercentileCalculatorPreview } from './previews/percentile-calculator';
import { Preview as RegexMatchExtractorPreview } from './previews/regex-match-extractor';
import { Preview as RegexSplitterPreview } from './previews/regex-splitter';
import { Preview as MockDataGeneratorPreview } from './previews/mock-data-generator';
import { Preview as PasswordGeneratorPreview } from './previews/password-generator';
import { Preview as PassphraseGeneratorPreview } from './previews/passphrase-generator';
import { Preview as PinGeneratorPreview } from './previews/pin-generator';
import { Preview as EncryptTextPreview } from './previews/encrypt-text';
import { Preview as CpcCalculatorPreview } from './previews/cpc-calculator';
import { Preview as CpmCalculatorPreview } from './previews/cpm-calculator';
import { Preview as CtrCalculatorPreview } from './previews/ctr-calculator';
import { Preview as RoasCalculatorPreview } from './previews/roas-calculator';
import { Preview as ConversionRatePreview } from './previews/conversion-rate';
import { Preview as UtmBuilderPreview } from './previews/utm-builder';
import { Preview as MarkupCalculatorPreview } from './previews/markup-calculator';
import { Preview as ProfitMarginPreview } from './previews/profit-margin';
import { Preview as BreakEvenCalculatorPreview } from './previews/break-even-calculator';
import { Preview as CommissionCalculatorPreview } from './previews/commission-calculator';
import { Preview as RevenueCalculatorPreview } from './previews/revenue-calculator';
import { Preview as MortgageCalculatorPreview } from './previews/mortgage-calculator';
import { Preview as SimpleInterestPreview } from './previews/simple-interest';
import { Preview as RoiCalculatorPreview } from './previews/roi-calculator';
import { Preview as SalaryCalculatorPreview } from './previews/salary-calculator';
import { Preview as FreelanceRateCalculatorPreview } from './previews/freelance-rate-calculator';
import { Preview as VatCalculatorPreview } from './previews/vat-calculator';
import { Preview as AmountInWordsPreview } from './previews/amount-in-words';
import { Preview as OctalConverterPreview } from './previews/octal-converter';
import { Preview as BrowserInfoPreview } from './previews/browser-info';
import { Preview as LengthConverterPreview } from './previews/length-converter';
import { Preview as WeightConverterPreview } from './previews/weight-converter';
import { Preview as TemperatureConverterPreview } from './previews/temperature-converter';
import { Preview as VolumeConverterPreview } from './previews/volume-converter';
import { Preview as AreaConverterPreview } from './previews/area-converter';
import { Preview as SpeedConverterPreview } from './previews/speed-converter';
import { Preview as BytesConverterPreview } from './previews/bytes-converter';
import { Preview as UnitConverterPreview } from './previews/unit-converter';
import { Preview as ResolutionCalculatorPreview } from './previews/resolution-calculator';
import { Preview as PaceCalculatorPreview } from './previews/pace-calculator';
import { Preview as AverageCalculatorPreview } from './previews/average-calculator';
import { Preview as WeightedAveragePreview } from './previews/weighted-average';
import { Preview as ExponentCalculatorPreview } from './previews/exponent-calculator';
import { Preview as FactorialCalculatorPreview } from './previews/factorial-calculator';
import { Preview as LogarithmCalculatorPreview } from './previews/logarithm-calculator';
import { Preview as ModuloCalculatorPreview } from './previews/modulo-calculator';
import { Preview as PrimeCheckerPreview } from './previews/prime-checker';
import { Preview as GcdLcmPreview } from './previews/gcd-lcm';
import { Preview as FractionCalculatorPreview } from './previews/fraction-calculator';
import { Preview as ProportionCalculatorPreview } from './previews/proportion-calculator';
import { Preview as RatioCalculatorPreview } from './previews/ratio-calculator';
import { Preview as QuadraticSolverPreview } from './previews/quadratic-solver';
import { Preview as RomanNumeralsPreview } from './previews/roman-numerals';
import { Preview as ScientificCalculatorPreview } from './previews/scientific-calculator';
import { Preview as NumberToWordsPreview } from './previews/number-to-words';
import { Preview as DiceRollerPreview } from './previews/dice-roller';
import { Preview as RandomNumberPreview } from './previews/random-number';
import { Preview as RandomPickerPreview } from './previews/random-picker';
import { Preview as RandomNamePreview } from './previews/random-name';
import { Preview as RandomColorPreview } from './previews/random-color';
import { Preview as PercentageCalculatorPreview } from './previews/percentage-calculator';
import { Preview as PercentageChangePreview } from './previews/percentage-change';
import { Preview as DiscountCalculatorPreview } from './previews/discount-calculator';
import { Preview as TipCalculatorPreview } from './previews/tip-calculator';
import { Preview as SplitBillPreview } from './previews/split-bill';
import { Preview as UnitPricePreview } from './previews/unit-price';
import { Preview as BmiCalculatorPreview } from './previews/bmi-calculator';
import { Preview as CalorieCalculatorPreview } from './previews/calorie-calculator';
import { Preview as CagrCalculatorPreview } from './previews/cagr-calculator';
import { Preview as InflationCalculatorPreview } from './previews/inflation-calculator';
import { Preview as RuleOf72Preview } from './previews/rule-of-72';
import { Preview as SavingsGoalPreview } from './previews/savings-goal';
import { Preview as SipCalculatorPreview } from './previews/sip-calculator';
import { Preview as FuelCostCalculatorPreview } from './previews/fuel-cost-calculator';
import { Preview as ElectricityCostCalculatorPreview } from './previews/electricity-cost-calculator';
import { Preview as DateDifferencePreview } from './previews/date-difference';
import { Preview as AddDaysPreview } from './previews/add-days';
import { Preview as AgeCalculatorPreview } from './previews/age-calculator';
import { Preview as WorkingDaysPreview } from './previews/working-days';
import { Preview as WeekNumberPreview } from './previews/week-number';
import { Preview as DurationCalculatorPreview } from './previews/duration-calculator';
import { Preview as TimeCalculatorPreview } from './previews/time-calculator';
import { Preview as Iso8601FormatterPreview } from './previews/iso-8601-formatter';
import { Preview as RelativeTimePreview } from './previews/relative-time';
import { Preview as CountdownTimerPreview } from './previews/countdown-timer';
import { Preview as TimerPreview } from './previews/timer';
import { Preview as StopwatchPreview } from './previews/stopwatch';
import { Preview as PomodoroTimerPreview } from './previews/pomodoro-timer';
import { Preview as BoldTextGeneratorPreview } from './previews/bold-text-generator';
import { Preview as ItalicTextGeneratorPreview } from './previews/italic-text-generator';
import { Preview as CursiveTextGeneratorPreview } from './previews/cursive-text-generator';
import { Preview as FancyTextGeneratorPreview } from './previews/fancy-text-generator';
import { Preview as BubbleTextPreview } from './previews/bubble-text';
import { Preview as SmallCapsTextPreview } from './previews/small-caps-text';
import { Preview as StrikethroughTextPreview } from './previews/strikethrough-text';
import { Preview as UpsideDownTextPreview } from './previews/upside-down-text';
import { Preview as ExtractHashtagsPreview } from './previews/extract-hashtags';
import { Preview as ExtractMentionsPreview } from './previews/extract-mentions';
import { Preview as HashtagFormatterPreview } from './previews/hashtag-formatter';
import { Preview as CaptionFormatterPreview } from './previews/caption-formatter';
import { Preview as SocialCharacterCounterPreview } from './previews/social-character-counter';
import { Preview as ThreadSplitterPreview } from './previews/thread-splitter';
import { Preview as CssShadowPreview } from './previews/css-shadow';
import { Preview as TextShadowGeneratorPreview } from './previews/text-shadow-generator';
import { Preview as BorderRadiusPreview } from './previews/border-radius';
import { Preview as GlassmorphismGeneratorPreview } from './previews/glassmorphism-generator';
import { Preview as NeumorphismGeneratorPreview } from './previews/neumorphism-generator';
import { Preview as NeoBrutalismGeneratorPreview } from './previews/neo-brutalism-generator';
import { Preview as CssButtonGeneratorPreview } from './previews/css-button-generator';
import { Preview as PxToRemPreview } from './previews/px-to-rem';
import { Preview as ClampGeneratorPreview } from './previews/clamp-generator';
import { Preview as TypeScalePreview } from './previews/type-scale';
import { Preview as ViewportCalculatorPreview } from './previews/viewport-calculator';
import { Preview as SpacingCalculatorPreview } from './previews/spacing-calculator';
import { Preview as GridCalculatorPreview } from './previews/grid-calculator';
import { Preview as GoldenRatioPreview } from './previews/golden-ratio';
import { Preview as AspectRatioPreview } from './previews/aspect-ratio';
import { Preview as DpiCalculatorPreview } from './previews/dpi-calculator';
import { Preview as ContrastCheckerPreview } from './previews/contrast-checker';
import { Preview as PaletteGeneratorPreview } from './previews/palette-generator';
import { Preview as LoremIpsumPreview } from './previews/lorem-ipsum';
import { Preview as CssFormatterPreview } from './previews/css-formatter';
import { Preview as CssPatternGeneratorPreview } from './previews/css-pattern-generator';
import { Preview as CssBlobGeneratorPreview } from './previews/css-blob-generator';
import { Preview as BackgroundGeneratorPreview } from './previews/background-generator';
import { Preview as QrGeneratorPreview } from './previews/qr-generator';
import { Preview as WifiQrPreview } from './previews/wifi-qr';
import { Preview as VcardQrPreview } from './previews/vcard-qr';
import { Preview as QrScannerPreview } from './previews/qr-scanner';
import { Preview as BarcodeGeneratorPreview } from './previews/barcode-generator';
import { Preview as EanBarcodePreview } from './previews/ean-barcode';
import { Preview as UpcBarcodePreview } from './previews/upc-barcode';
import { Preview as InvoiceGeneratorPreview } from './previews/invoice-generator';
import { Preview as QuoteGeneratorPreview } from './previews/quote-generator';
import { Preview as ProformaInvoicePreview } from './previews/proforma-invoice';
import { Preview as ReceiptGeneratorPreview } from './previews/receipt-generator';
import { Preview as BillGeneratorPreview } from './previews/bill-generator';
import { Preview as CreditNotePreview } from './previews/credit-note';
import { Preview as EncryptFilePreview } from './previews/encrypt-file';
import { Preview as FileSizeAnalyzerPreview } from './previews/file-size-analyzer';
import { Preview as DuplicateFilesPreview } from './previews/duplicate-files';
import { Preview as FileComparePreview } from './previews/file-compare';
import { Preview as ZipToolPreview } from './previews/zip-tool';
import { Preview as ZipCreatePreview } from './previews/zip-create';
import { Preview as ExifViewerPreview } from './previews/exif-viewer';
import { Preview as TextRedactorPreview } from './previews/text-redactor';
import { Preview as PackingSlipPreview } from './previews/packing-slip';
import { Preview as PurchaseOrderPreview } from './previews/purchase-order';
import { Preview as ExpenseReportPreview } from './previews/expense-report';
import { Preview as InvoiceHoursPreview } from './previews/invoice-hours';
import { Preview as GrayscaleImagePreview } from './previews/grayscale-image';
import { Preview as SepiaFilterPreview } from './previews/sepia-filter';
import { Preview as InvertImagePreview } from './previews/invert-image';
import { Preview as BlurImagePreview } from './previews/blur-image';
import { Preview as SharpenImagePreview } from './previews/sharpen-image';
import { Preview as PosterizeImagePreview } from './previews/posterize-image';
import { Preview as ThresholdImagePreview } from './previews/threshold-image';
import { Preview as ImageFlipPreview } from './previews/image-flip';
import { Preview as ImageRotatePreview } from './previews/image-rotate';
import { Preview as RoundedCornersPreview } from './previews/rounded-corners';
import { Preview as CircleCropPreview } from './previews/circle-crop';
import { Preview as ImageBorderPreview } from './previews/image-border';
import { Preview as ImageSplitPreview } from './previews/image-split';
import { Preview as ImageCombinePreview } from './previews/image-combine';
import { Preview as ImageDimensionsPreview } from './previews/image-dimensions';
import { Preview as ImageComparePreview } from './previews/image-compare';
import { Preview as ImageViewerPreview } from './previews/image-viewer';
import { Preview as ImageToAsciiPreview } from './previews/image-to-ascii';
import { Preview as ImageRedactPreview } from './previews/image-redact';
import { Preview as ImageToIcoPreview } from './previews/image-to-ico';
import { Preview as WebcamPhotoPreview } from './previews/webcam-photo';
import { Preview as MemeGeneratorPreview } from './previews/meme-generator';
import { Preview as SolarizeImagePreview } from './previews/solarize-image';
import { Preview as GammaCorrectionPreview } from './previews/gamma-correction';
import { Preview as HueShiftPreview } from './previews/hue-shift';
import { Preview as VignetteEffectPreview } from './previews/vignette-effect';
import { Preview as DuotoneGeneratorPreview } from './previews/duotone-generator';
import { Preview as ColorizeImagePreview } from './previews/colorize-image';
import { Preview as ImageColorBlindnessPreview } from './previews/image-color-blindness';
import { Preview as EmbossImagePreview } from './previews/emboss-image';
import { Preview as EdgeDetectionPreview } from './previews/edge-detection';
import { Preview as FilmGrainPreview } from './previews/film-grain';
import { Preview as ImagePixelatePreview } from './previews/image-pixelate';
import { Preview as HalftoneGeneratorPreview } from './previews/halftone-generator';
import { Preview as PhotoToSketchPreview } from './previews/photo-to-sketch';
import { Preview as ImageEffectsPreview } from './previews/image-effects';
import { Preview as PdfDeletePagesPreview } from './previews/pdf-delete-pages';
import { Preview as PdfExtractPreview } from './previews/pdf-extract';
import { Preview as PdfExtractOddEvenPreview } from './previews/pdf-extract-odd-even';
import { Preview as PdfReorderPreview } from './previews/pdf-reorder';
import { Preview as PdfRotatePreview } from './previews/pdf-rotate';
import { Preview as PdfReversePreview } from './previews/pdf-reverse';
import { Preview as PdfDuplicatePreview } from './previews/pdf-duplicate';
import { Preview as PdfInterleavePreview } from './previews/pdf-interleave';
import { Preview as PdfDeleteBlankPreview } from './previews/pdf-delete-blank';
import { Preview as PdfPageNumbersPreview } from './previews/pdf-page-numbers';
import { Preview as PdfBatesPreview } from './previews/pdf-bates';
import { Preview as PdfHeaderFooterPreview } from './previews/pdf-header-footer';
import { Preview as PdfAddDatePreview } from './previews/pdf-add-date';
import { Preview as PdfWatermarkPreview } from './previews/pdf-watermark';
import { Preview as PdfMarginsPreview } from './previews/pdf-margins';
import { Preview as PdfResizePreview } from './previews/pdf-resize';
import { Preview as PdfCropPreview } from './previews/pdf-crop';
import { Preview as PdfNUpPreview } from './previews/pdf-n-up';
import { Preview as PdfBookletPreview } from './previews/pdf-booklet';
import { Preview as PdfInspectorPreview } from './previews/pdf-inspector';
import { Preview as PdfPageCounterPreview } from './previews/pdf-page-counter';
import { Preview as PdfPageDimensionsPreview } from './previews/pdf-page-dimensions';
import { Preview as PdfFontsPreview } from './previews/pdf-fonts';
import { Preview as PdfAttachmentsPreview } from './previews/pdf-attachments';
import { Preview as PdfVersionPreview } from './previews/pdf-version';
import { Preview as PdfColorSpacePreview } from './previews/pdf-color-space';
import { Preview as PdfSizeAnalyzerPreview } from './previews/pdf-size-analyzer';
import { Preview as PdfWordCounterPreview } from './previews/pdf-word-counter';
import { Preview as PdfRemoveMetadataPreview } from './previews/pdf-remove-metadata';
import { Preview as PdfFlattenPreview } from './previews/pdf-flatten';
import { Preview as PdfViewerPreview } from './previews/pdf-viewer';
import { Preview as PdfPresentationPreview } from './previews/pdf-presentation';
import { Preview as PdfScreenshotPreview } from './previews/pdf-screenshot';
import { Preview as PdfComparePreview } from './previews/pdf-compare';
import { Preview as PdfToHtmlPreview } from './previews/pdf-to-html';
import { Preview as PdfToWebpPreview } from './previews/pdf-to-webp';
import { Preview as TextToPdfPreview } from './previews/text-to-pdf';
import { Preview as PdfSignPreview } from './previews/pdf-sign';
import { Preview as PdfAnnotatePreview } from './previews/pdf-annotate';
import { Preview as PdfEditorPreview } from './previews/pdf-editor';
import { Preview as AudioConverterPreview } from './previews/audio-converter';
import { Preview as AudioTrimmerPreview } from './previews/audio-trimmer';
import { Preview as AudioVolumePreview } from './previews/audio-volume';
import { Preview as NormalizeAudioPreview } from './previews/normalize-audio';
import { Preview as AudioFadePreview } from './previews/audio-fade';
import { Preview as ReverseAudioPreview } from './previews/reverse-audio';
import { Preview as StereoToMonoPreview } from './previews/stereo-to-mono';
import { Preview as AudioSpeedPreview } from './previews/audio-speed';
import { Preview as AudioTempoPreview } from './previews/audio-tempo';
import { Preview as AudioPitchPreview } from './previews/audio-pitch';
import { Preview as RemoveSilencePreview } from './previews/remove-silence';
import { Preview as AudioJoinerPreview } from './previews/audio-joiner';
import { Preview as AudioInspectorPreview } from './previews/audio-inspector';
import { Preview as AudioWaveformPreview } from './previews/audio-waveform';
import { Preview as AudioSpectrogramPreview } from './previews/audio-spectrogram';
import { Preview as ToneGeneratorPreview } from './previews/tone-generator';
import { Preview as FrequencySweepPreview } from './previews/frequency-sweep';
import { Preview as DtmfGeneratorPreview } from './previews/dtmf-generator';
import { Preview as BinauralBeatsPreview } from './previews/binaural-beats';
import { Preview as NoiseGeneratorPreview } from './previews/noise-generator';
import { Preview as MetronomePreview } from './previews/metronome';
import { Preview as VideoInspectorPreview } from './previews/video-inspector';
import { Preview as VideoConverterPreview } from './previews/video-converter';
import { Preview as VideoRotatePreview } from './previews/video-rotate';
import { Preview as VideoResizePreview } from './previews/video-resize';
import { Preview as VideoCropPreview } from './previews/video-crop';
import { Preview as VideoThumbnailsPreview } from './previews/video-thumbnails';
import { Preview as GifMakerPreview } from './previews/gif-maker';
import { Preview as GifFramesPreview } from './previews/gif-frames';
import { Preview as VoiceRecorderPreview } from './previews/voice-recorder';
import { Preview as WebcamRecorderPreview } from './previews/webcam-recorder';
import { Preview as ScreenRecorderPreview } from './previews/screen-recorder';
import { Preview as OgImageMakerPreview } from './previews/og-image-maker';
import { Preview as InstagramPostImagePreview } from './previews/instagram-post-image';
import { Preview as InstagramStoryImagePreview } from './previews/instagram-story-image';
import { Preview as LinkedinBannerImagePreview } from './previews/linkedin-banner-image';
import { Preview as LinkedinPostImagePreview } from './previews/linkedin-post-image';
import { Preview as XHeaderImagePreview } from './previews/x-header-image';
import { Preview as XPostImagePreview } from './previews/x-post-image';
import { Preview as YoutubeBannerImagePreview } from './previews/youtube-banner-image';
import { Preview as YoutubeThumbnailImagePreview } from './previews/youtube-thumbnail-image';
import { Preview as SocialImageMakerPreview } from './previews/social-image-maker';
import { Preview as SocialImageResizerPreview } from './previews/social-image-resizer';
import { Preview as ProfilePictureMakerPreview } from './previews/profile-picture-maker';
import { Preview as BrowserMockupPreview } from './previews/browser-mockup';
import { Preview as MacosWindowFramePreview } from './previews/macos-window-frame';
import { Preview as WindowsWindowFramePreview } from './previews/windows-window-frame';
import { Preview as LaptopMockupPreview } from './previews/laptop-mockup';
import { Preview as PhoneMockupPreview } from './previews/phone-mockup';
import { Preview as AddTextToImagePreview } from './previews/add-text-to-image';
import { Preview as AddCaptionPreview } from './previews/add-caption';
import { Preview as CodeToImagePreview } from './previews/code-to-image';
import { Preview as BatchImagesPreview } from './previews/batch-images';
import { Preview as BatchResizePreview } from './previews/batch-resize';
import { Preview as BatchCropPreview } from './previews/batch-crop';
import { Preview as ImageTransformPreview } from './previews/image-transform';
import { Preview as ContactSheetPreview } from './previews/contact-sheet';
import { Preview as RemoveBackgroundPreview } from './previews/remove-background';
import { Preview as GreenScreenRemoverPreview } from './previews/green-screen-remover';
import { Preview as SignatureExtractorPreview } from './previews/signature-extractor';
import { Preview as PdfImagesPreview } from './previews/pdf-images';
import { Preview as FaviconGeneratorPreview } from './previews/favicon-generator';
import { Preview as TextFaviconPreview } from './previews/text-favicon';
import { Preview as AppIconGeneratorPreview } from './previews/app-icon-generator';
import { Preview as PlaceholderImagePreview } from './previews/placeholder-image';
import { Preview as NoiseTextureGeneratorPreview } from './previews/noise-texture-generator';
import { Preview as SpriteSheetGeneratorPreview } from './previews/sprite-sheet-generator';
import { Preview as SvgToolsPreview } from './previews/svg-tools';
import { Preview as SvgInspectorPreview } from './previews/svg-inspector';
import { Preview as SvgOptimizerPreview } from './previews/svg-optimizer';
import { Preview as SvgToPngPreview } from './previews/svg-to-png';
import { Preview as FontInspectorPreview } from './previews/font-inspector';
import { Preview as FontPairingPreview } from './previews/font-pairing';
import { Preview as PdfRestrictPreview } from './previews/pdf-restrict';
import { Preview as DocxToPdfPreview } from './previews/docx-to-pdf';
import { Preview as HarSanitizerPreview } from './previews/har-sanitizer';
import { Preview as UnlockPdfPreview } from './previews/unlock-pdf';
import { Preview as JpgToPdfUnder100kbPreview } from './previews/jpg-to-pdf-under-100kb';
import { Preview as SignatureResizerPreview } from './previews/signature-resizer';
import { Preview as BulkQrGeneratorPreview } from './previews/bulk-qr-generator';
import { Preview as HarViewerPreview } from './previews/har-viewer';
import { Preview as GamepadTesterPreview } from './previews/gamepad-tester';
import { Preview as StickDriftTestPreview } from './previews/stick-drift-test';
import { Preview as RefreshRateTestPreview } from './previews/refresh-rate-test';
import { Preview as ReactionTimeTestPreview } from './previews/reaction-time-test';
import { Preview as CpsTestPreview } from './previews/cps-test';
import { Preview as DeadPixelTestPreview } from './previews/dead-pixel-test';
import { Preview as SpeakerTestPreview } from './previews/speaker-test';
import { Preview as BionicReadingPreview } from './previews/bionic-reading';
import { Preview as SpeedReaderPreview } from './previews/speed-reader';
import { Preview as TypingTestPreview } from './previews/typing-test';
import { Preview as BcryptGeneratorPreview } from './previews/bcrypt-generator';
import { Preview as JavascriptMinifierPreview } from './previews/javascript-minifier';
import { Preview as JavascriptFormatterPreview } from './previews/javascript-formatter';
import { Preview as SortingVisualizerPreview } from './previews/sorting-visualizer';
import { Preview as CubicBezierPreview } from './previews/cubic-bezier';
import { Preview as ClipPathGeneratorPreview } from './previews/clip-path-generator';
import { Preview as CssTrianglePreview } from './previews/css-triangle';
import { Preview as CssLoaderGeneratorPreview } from './previews/css-loader-generator';
import { Preview as CssSwitchGeneratorPreview } from './previews/css-switch-generator';
import { Preview as CssCheckboxGeneratorPreview } from './previews/css-checkbox-generator';
import { Preview as GlitchTextGeneratorPreview } from './previews/glitch-text-generator';
import { Preview as ColorShadesPreview } from './previews/color-shades';
import { Preview as ColorMixerPreview } from './previews/color-mixer';
import { Preview as ImageDitheringPreview } from './previews/image-dithering';
import { Preview as PixelSortingPreview } from './previews/pixel-sorting';
import { Preview as FisheyeFilterPreview } from './previews/fisheye-filter';
import { Preview as PhotoDateStampPreview } from './previews/photo-date-stamp';
import { Preview as AverageColorPreview } from './previews/average-color';
import { Preview as RingtoneMakerPreview } from './previews/ringtone-maker';
import { Preview as Mp3ToM4rPreview } from './previews/mp3-to-m4r';
import { Preview as AudioToVideoPreview } from './previews/audio-to-video';
import { Preview as MovieBarcodePreview } from './previews/movie-barcode';
import { Preview as VideoToAsciiPreview } from './previews/video-to-ascii';
import { Preview as SpotifyWrappedPreview } from './previews/spotify-wrapped';
import { Preview as NetflixWrappedPreview } from './previews/netflix-wrapped';
import { Preview as YoutubeWrappedPreview } from './previews/youtube-wrapped';
import { Preview as InstagramUnfollowersPreview } from './previews/instagram-unfollowers';
import { Preview as LivePhotoToVideoPreview } from './previews/live-photo-to-video';
import { Preview as LivePhotoToGifPreview } from './previews/live-photo-to-gif';
import { Preview as MotionPhotoToVideoPreview } from './previews/motion-photo-to-video';
import { Preview as ThumbImpressionResizerPreview } from './previews/thumb-impression-resizer';
import { Preview as MapsTimelineViewerPreview } from './previews/maps-timeline-viewer';
import { Preview as WebsiteDarkModePreview } from './previews/website-dark-mode';
import { Preview as CompressPdfTo50kbPreview } from './previews/compress-pdf-to-50kb';
import { Preview as CompressPdfTo100kbPreview } from './previews/compress-pdf-to-100kb';
import { Preview as CompressPdfTo200kbPreview } from './previews/compress-pdf-to-200kb';
import { Preview as CompressPdfTo500kbPreview } from './previews/compress-pdf-to-500kb';

/**
 * Inline SVG previews for the landing tool cards — one recognizable mini-scene
 * per tool. Inline (not raster) so they need no network request, theme
 * automatically via --zen-color-* variables, and cost the JS budget nothing.
 */

const C = {
  accent: 'var(--zen-color-primary)',
  accentSoft: 'var(--zen-color-primary-soft)',
  muted: 'var(--zen-color-muted-fg)',
  border: 'var(--zen-color-border)',
  ok: 'var(--zen-color-success)',
  bad: 'var(--zen-color-error)',
  fg: 'var(--zen-color-foreground)',
  paper: 'var(--zen-color-background)',
};

function Frame(props: { children: JSX.Element }) {
  return (
    <svg viewBox="0 0 200 104" width="100%" height="100%" role="img" aria-hidden="true">
      {props.children}
    </svg>
  );
}

function pictureGlyph(x: number, y: number, w: number, h: number) {
  return (
    <>
      <rect x={x} y={y} width={w} height={h} rx="7" fill={C.accentSoft} stroke={C.border} stroke-width="2" />
      <circle cx={x + w * 0.28} cy={y + h * 0.32} r={h * 0.11} fill={C.accent} />
      <path
        d={`M${x + 6} ${y + h - 8} L${x + w * 0.4} ${y + h * 0.5} L${x + w * 0.62} ${y + h * 0.72} L${x + w * 0.8} ${y + h * 0.48} L${x + w - 6} ${y + h - 8} Z`}
        fill={C.accent}
        opacity="0.4"
      />
    </>
  );
}

export function ImagePreview() {
  return (
    <Frame>
      {pictureGlyph(30, 26, 88, 58)}
      <rect x="120" y="56" width="52" height="24" rx="6" fill={C.accent} />
      <text x="146" y="72" fill="#fff" font-size="13" font-weight="700" text-anchor="middle">
        100KB
      </text>
      <g stroke={C.accent} stroke-width="3" stroke-linecap="round">
        <path d="M128 38 h30" />
        <path d="M152 32 l8 6 l-8 6" fill="none" />
      </g>
    </Frame>
  );
}

export function MetadataPreview() {
  return (
    <Frame>
      {pictureGlyph(24, 26, 88, 58)}
      {/* location pin being removed */}
      <g transform="translate(132 30)">
        <path
          d="M28 6 C40 6 48 15 48 26 C48 40 28 54 28 54 C28 54 8 40 8 26 C8 15 16 6 28 6 Z"
          fill={C.bad}
          opacity="0.18"
          stroke={C.bad}
          stroke-width="2.5"
        />
        <circle cx="28" cy="26" r="7" fill={C.bad} />
        <line x1="8" y1="6" x2="48" y2="52" stroke={C.bad} stroke-width="4" stroke-linecap="round" />
      </g>
    </Frame>
  );
}

export function FileInspectPreview() {
  return (
    <Frame>
      {/* the file, with a corner fold and a couple of lines of content */}
      <path
        d="M44 18 h44 l22 22 v46 a6 6 0 0 1 -6 6 h-60 a6 6 0 0 1 -6 -6 v-62 a6 6 0 0 1 6 -6 z"
        fill={C.paper}
        stroke={C.border}
        stroke-width="2"
      />
      <path d="M88 18 v22 h22" fill="none" stroke={C.border} stroke-width="2" />
      <g fill={C.accentSoft}>
        <rect x="54" y="50" width="40" height="6" rx="3" />
        <rect x="54" y="62" width="30" height="6" rx="3" />
      </g>
      {/* what the reading found: a location pin the owner did not put there */}
      <path
        d="M64 74 C69 74 73 78 73 83 C73 89 64 96 64 96 C64 96 55 89 55 83 C55 78 59 74 64 74 Z"
        fill={C.bad}
        opacity="0.85"
      />
      {/* the lens */}
      <circle cx="132" cy="52" r="26" fill={C.accentSoft} opacity="0.5" />
      <circle cx="132" cy="52" r="26" fill="none" stroke={C.accent} stroke-width="4" />
      <path d="M151 71 l18 18" stroke={C.accent} stroke-width="7" stroke-linecap="round" />
    </Frame>
  );
}

export function ImageConvertPreview() {
  const label = (x: number, text: string, fill: string, color: string) => (
    <g transform={`translate(${x} 38)`}>
      <rect x="0" y="0" width="56" height="28" rx="6" fill={fill} stroke={C.border} stroke-width="2" />
      <text x="28" y="19" fill={color} font-size="13" font-weight="700" text-anchor="middle">
        {text}
      </text>
    </g>
  );
  return (
    <Frame>
      {label(16, 'HEIC', C.accentSoft, C.fg)}
      <g stroke={C.accent} stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
        <path d="M82 52 h34" />
        <path d="M110 46 l8 6 l-8 6" fill="none" />
      </g>
      {label(128, 'JPG', C.accent, '#fff')}
    </Frame>
  );
}

export function PdfSplitPreview() {
  const sheet = (x: number, y: number, label: string) => (
    <g transform={`translate(${x} ${y})`}>
      <rect x="0" y="0" width="40" height="52" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
      <g fill={C.accentSoft}>
        <rect x="7" y="10" width="26" height="5" rx="2.5" />
        <rect x="7" y="20" width="18" height="5" rx="2.5" />
      </g>
      <text x="20" y="44" fill={C.muted} font-size="11" font-weight="700" text-anchor="middle">
        {label}
      </text>
    </g>
  );
  return (
    <Frame>
      {/* the source, and the cut through it */}
      {sheet(20, 26, '1-9')}
      <path
        d="M74 18 v68"
        stroke={C.bad}
        stroke-width="2.5"
        stroke-dasharray="5 5"
        stroke-linecap="round"
      />
      {sheet(92, 12, 'p2')}
      {sheet(140, 40, 'p7')}
    </Frame>
  );
}

export function PdfToTextPreview() {
  return (
    <Frame>
      {/* the document */}
      <g transform="translate(22 24)">
        <rect x="0" y="0" width="46" height="58" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
        <g fill={C.accentSoft}>
          <rect x="8" y="10" width="30" height="5" rx="2.5" />
          <rect x="8" y="21" width="22" height="5" rx="2.5" />
          <rect x="8" y="32" width="30" height="5" rx="2.5" />
        </g>
        <text x="23" y="52" fill={C.muted} font-size="10" font-weight="700" text-anchor="middle">
          PDF
        </text>
      </g>
      <g stroke={C.accent} stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
        <path d="M78 52 h22" />
        <path d="M96 46 l8 6 l-8 6" fill="none" />
      </g>
      {/* plain text: just the words, line by line */}
      <g transform="translate(116 20)">
        <rect x="0" y="0" width="62" height="66" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
        <text x="9" y="20" fill={C.accent} font-size="13" font-weight="700" font-family="ui-monospace, monospace">
          Aa
        </text>
        <g fill={C.fg} opacity="0.55">
          <rect x="9" y="30" width="44" height="4" rx="2" />
          <rect x="9" y="40" width="36" height="4" rx="2" />
          <rect x="9" y="50" width="42" height="4" rx="2" />
        </g>
        <text x="53" y="60" fill={C.muted} font-size="8" font-weight="700" text-anchor="end">
          TXT
        </text>
      </g>
    </Frame>
  );
}

/**
 * The text codecs share one scene: the same word on both sides, plain on the
 * left and encoded on the right, with an arrow each way because every one of
 * these pages decodes as well as encodes.
 */
function codecPreview(plain: string, coded: string, codedName: string) {
  const card = (x: number, text: string, name: string, accent: boolean) => (
    <g transform={`translate(${x} 22)`}>
      <rect x="0" y="0" width="76" height="60" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text
        x="38"
        y="32"
        fill={accent ? C.accent : C.fg}
        font-size="11"
        font-weight="700"
        font-family="ui-monospace, monospace"
        text-anchor="middle"
      >
        {text}
      </text>
      <text x="38" y="50" fill={C.muted} font-size="8" font-weight="700" text-anchor="middle">
        {name}
      </text>
    </g>
  );
  return (
    <Frame>
      {card(12, plain, 'TEXT', false)}
      <g stroke={C.accent} stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M93 44 h14" />
        <path d="M103 39 l5 5 l-5 5" />
        <path d="M107 62 h-14" />
        <path d="M97 57 l-5 5 l5 5" />
      </g>
      {card(112, coded, codedName, true)}
    </Frame>
  );
}

export const Base64Preview = () => codecPreview('café', 'Y2Fmw6k=', 'BASE64');
export const UrlEncoderPreview = () => codecPreview('a b&c', 'a%20b%26c', 'URL');
export const HtmlEntitiesPreview = () => codecPreview('<p>', '&lt;p&gt;', 'HTML');
export const HexEncoderPreview = () => codecPreview('Hi!', '48 69 21', 'HEX');
export const Base32EncoderPreview = () => codecPreview('fo', 'MZXQ====', 'BASE32');
export const UnicodeConverterPreview = () => codecPreview('café', 'caf\\u00e9', 'ESCAPED');

// Everyday (utilities): one calcPreview line each.
export const CompoundInterestPreview = () => calcPreview('10k · 5% · 10y', '16,289', 'BALANCE');

/**
 * The developer calculators share one scene: what you type on the left and one
 * of the answers on the right, with a single arrow, since they compute one way.
 */
function calcPreview(input: string, answer: string, caption: string) {
  const card = (x: number, text: string, name: string, accent: boolean) => (
    <g transform={`translate(${x} 22)`}>
      <rect x="0" y="0" width="80" height="60" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text
        x="40"
        y="32"
        fill={accent ? C.accent : C.fg}
        font-size="10"
        font-weight="700"
        font-family="ui-monospace, monospace"
        text-anchor="middle"
      >
        {text}
      </text>
      <text x="40" y="50" fill={C.muted} font-size="8" font-weight="700" text-anchor="middle">
        {name}
      </text>
    </g>
  );
  return (
    <Frame>
      {card(8, input, 'INPUT', false)}
      <g stroke={C.accent} stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M93 52 h14" />
        <path d="M103 47 l5 5 l-5 5" />
      </g>
      {card(112, answer, caption, true)}
    </Frame>
  );
}

/** The reference pages: a search box over a short list, the first entry lit as the match. */
function referencePreview(query: string, rows: [string, string][]) {
  return (
    <Frame>
      <rect x="20" y="8" width="160" height="20" rx="10" fill={C.paper} stroke={C.border} stroke-width="2" />
      <circle cx="33" cy="18" r="4" fill="none" stroke={C.muted} stroke-width="1.5" />
      <path d="M36 21 l3 3" stroke={C.muted} stroke-width="1.5" stroke-linecap="round" />
      <text x="44" y="22" fill={C.fg} font-size="9" font-family="ui-monospace, monospace">
        {query}
      </text>
      {rows.map(([code, title], i) => (
        <g transform={`translate(20 ${34 + i * 22})`}>
          <rect
            x="0"
            y="0"
            width="160"
            height="18"
            rx="4"
            fill={i === 0 ? C.accentSoft : C.paper}
            stroke={i === 0 ? C.accent : C.border}
            stroke-width="1.5"
          />
          <text x="8" y="13" fill={i === 0 ? C.accent : C.fg} font-size="9" font-weight="700" font-family="ui-monospace, monospace">
            {code}
          </text>
          <text x="152" y="13" fill={C.muted} font-size="8" text-anchor="end">
            {title}
          </text>
        </g>
      ))}
    </Frame>
  );
}

export const SubnetCalculatorPreview = () => calcPreview('10.0.0.0/26', '62', 'HOSTS');
export const CidrSplitterPreview = () => calcPreview('/24 into 4', '4 × /26', 'SUBNETS');
export const IpRangeToCidrPreview = () => calcPreview('.10 to .20', '4 blocks', 'CIDR');
export const Ipv6CalculatorPreview = () => calcPreview('0db8:0000', 'db8::', 'IPV6');
export const IpConverterPreview = () => calcPreview('10.0.0.1', '167772161', 'INTEGER');
export const NumberBaseConverterPreview = () => calcPreview('255', 'ff', 'HEX');
export const TimestampConverterPreview = () => calcPreview('1700000000', '2023-11-14', 'UTC');
export const CronHelperPreview = () => calcPreview('0 9 * * 1', 'Mon 09:00', 'NEXT RUN');
export const SemverCalculatorPreview = () => calcPreview('^1.2.3', '1.9.0 ✓', 'IN RANGE');
export const ChmodCalculatorPreview = () => calcPreview('rwxr-xr-x', '755', 'OCTAL');
export const UrlParserPreview = () => calcPreview('a.com/x?y=1', 'a.com', 'HOST');
export const QueryStringBuilderPreview = () => calcPreview('q = a b', '?q=a%20b', 'QUERY');
export const QueryStringParserPreview = () => calcPreview('?q=a%20b', 'q = a b', 'PARAMS');
export const UserAgentPreview = () => calcPreview('Mozilla/5.0', 'Firefox', 'BROWSER');
export const MimeLookupPreview = () =>
  referencePreview('webp', [['.webp', 'image/webp'], ['.png', 'image/png'], ['.svg', 'image/svg+xml']]);
export const HttpStatusPreview = () =>
  referencePreview('40', [['404', 'Not Found'], ['401', 'Unauthorized'], ['403', 'Forbidden']]);
export const HttpHeadersReferencePreview = () =>
  referencePreview('cache', [['Cache-Control', 'both'], ['ETag', 'response'], ['Age', 'response']]);
export const AsciiTablePreview = () =>
  referencePreview('A', [['65', 'A  0x41'], ['97', 'a  0x61'], ['48', '0  0x30']]);
export const GitCommandsPreview = () =>
  referencePreview('undo', [['git revert', 'undo safely'], ['git reset', 'move back'], ['git reflog', 'find lost']]);
export const RegexLibraryPreview = () =>
  referencePreview('date', [['\\d{4}-\\d{2}', 'ISO date'], ['\\d{2}:\\d{2}', 'time'], ['^#[0-9a-f]', 'colour']]);

export function PdfToImagesPreview() {
  return (
    <Frame>
      {/* the document */}
      <g transform="translate(22 24)">
        <rect x="0" y="0" width="46" height="58" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
        <g fill={C.accentSoft}>
          <rect x="8" y="10" width="30" height="5" rx="2.5" />
          <rect x="8" y="21" width="22" height="5" rx="2.5" />
          <rect x="8" y="32" width="30" height="5" rx="2.5" />
        </g>
        <text x="23" y="52" fill={C.muted} font-size="10" font-weight="700" text-anchor="middle">
          PDF
        </text>
      </g>
      <g stroke={C.accent} stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
        <path d="M78 52 h22" />
        <path d="M96 46 l8 6 l-8 6" fill="none" />
      </g>
      {/* the pages, now pictures */}
      {[0, 1].map((i) => (
        <g transform={`translate(${116 + i * 30} ${26 + i * 14})`}>
          <rect x="0" y="0" width="46" height="46" rx="5" fill={C.accentSoft} stroke={C.border} stroke-width="2" />
          <circle cx="14" cy="15" r="5" fill={C.accent} />
          <path d="M5 38 L18 22 L26 30 L34 20 L41 38 Z" fill={C.accent} opacity="0.45" />
        </g>
      ))}
    </Frame>
  );
}

export function RedactPreview() {
  return (
    <Frame>
      <g transform="translate(40 18)">
        <rect x="0" y="0" width="120" height="68" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
        <g fill={C.accentSoft}>
          <rect x="12" y="12" width="60" height="7" rx="3.5" />
          <rect x="12" y="44" width="96" height="7" rx="3.5" />
          <rect x="12" y="56" width="70" height="7" rx="3.5" />
        </g>
        {/* the line that is gone, not covered */}
        <rect x="12" y="26" width="84" height="12" rx="2" fill={C.fg} />
      </g>
    </Frame>
  );
}

export function SheetCleanPreview() {
  const row = (y: number, fill: string, w = 92) => <rect x="0" y={y} width={w} height="9" rx="2" fill={fill} />;
  return (
    <Frame>
      <g transform="translate(28 22)">
        <rect x="-6" y="-6" width="104" height="72" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
        {row(0, C.accentSoft)}
        {row(13, C.accentSoft)}
        {/* the duplicate and the blank, on their way out */}
        {row(26, C.bad)}
        {row(39, C.border, 40)}
        {row(52, C.accentSoft)}
      </g>
      <g stroke={C.accent} stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
        <path d="M136 52 h22" />
        <path d="M154 46 l8 6 l-8 6" fill="none" />
      </g>
      <g transform="translate(150 34)">
        <circle cx="14" cy="18" r="14" fill={C.ok} opacity="0.18" />
        <path d="M7 18 l5 5 l10 -11" fill="none" stroke={C.ok} stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
      </g>
    </Frame>
  );
}

export function ImageResizePreview() {
  return (
    <Frame>
      {/* the original, and the exact box it has to land in */}
      {pictureGlyph(20, 20, 76, 64)}
      <g stroke={C.accent} stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
        <path d="M104 52 h20" />
        <path d="M120 46 l8 6 l-8 6" fill="none" />
      </g>
      <rect
        x="138"
        y="26"
        width="52"
        height="52"
        rx="5"
        fill={C.accentSoft}
        stroke={C.accent}
        stroke-width="2.5"
        stroke-dasharray="6 4"
      />
      <text x="164" y="57" fill={C.fg} font-size="12" font-weight="700" text-anchor="middle">
        1:1
      </text>
    </Frame>
  );
}

export function ImageCropPreview() {
  return (
    <Frame>
      {/* the photo, dimmed outside the selection */}
      <rect x="24" y="18" width="152" height="68" rx="6" fill={C.accentSoft} stroke={C.border} stroke-width="2" />
      <circle cx="58" cy="42" r="9" fill={C.accent} opacity="0.5" />
      <path d="M30 80 L66 44 L86 62 L110 38 L170 80 Z" fill={C.accent} opacity="0.25" />
      <rect x="64" y="28" width="76" height="48" fill="none" stroke={C.accent} stroke-width="2.5" />
      {/* the handles */}
      {([
        [64, 28],
        [140, 28],
        [64, 76],
        [140, 76],
      ] as const).map(([x, y]) => (
        <rect x={x - 4} y={y - 4} width="8" height="8" rx="1.5" fill={C.accent} />
      ))}
    </Frame>
  );
}

export function ScreenshotSplitPreview() {
  return (
    <Frame>
      {/* one tall capture on the left, its pieces on the right */}
      <rect x="26" y="14" width="46" height="76" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
      {[20, 30, 40, 50, 60, 70, 80].map((y) => (
        <rect x="32" y={y} width={y % 20 === 0 ? 28 : 34} height="4" rx="2" fill={C.accentSoft} />
      ))}
      {/* the cuts, sitting in the gaps between the lines rather than on them */}
      {[45, 75].map((y) => (
        <path d={`M22 ${y} h54`} stroke={C.accent} stroke-width="2" stroke-dasharray="4 3" />
      ))}
      <g stroke={C.muted} stroke-width="2.5" stroke-linecap="round">
        <path d="M84 52 h16" />
        <path d="M94 46 l8 6 l-8 6" fill="none" />
      </g>
      {[14, 42, 70].map((y) => (
        <rect x="112" y={y} width="46" height="22" rx="4" fill={C.paper} stroke={C.accent} stroke-width="2" />
      ))}
    </Frame>
  );
}

export function ColorPickerPreview() {
  return (
    <Frame>
      {/* the picture, with a dropper over it */}
      <rect x="24" y="16" width="92" height="60" rx="6" fill={C.accentSoft} stroke={C.border} stroke-width="2" />
      <path d="M28 70 L58 40 L76 58 L94 42 L112 70 Z" fill={C.accent} opacity="0.3" />
      <circle cx="52" cy="34" r="7" fill={C.accent} opacity="0.55" />
      <g stroke={C.fg} stroke-width="2.5" stroke-linecap="round">
        <path d="M84 34 l12 12" />
        <path d="M96 46 l-8 8 a4 4 0 0 1 -6 -6 l8 -8" fill="none" />
      </g>
      <circle cx="84" cy="34" r="3.5" fill={C.accent} stroke={C.paper} stroke-width="1.5" />
      {/* the palette it found, widest share first */}
      {([
        [C.accent, 26, 0],
        [C.ok, 18, 30],
        [C.muted, 12, 52],
        [C.bad, 8, 68],
      ] as const).map(([fill, w, dx]) => (
        <rect x={24 + dx} y="84" width={w} height="10" rx="3" fill={fill} />
      ))}
      <rect x="128" y="16" width="48" height="78" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      {[24, 40, 56, 72].map((y) => (
        <rect x="136" y={y} width="32" height="8" rx="2" fill={C.accentSoft} />
      ))}
    </Frame>
  );
}

export function BatchRenamePreview() {
  return (
    <Frame>
      {/* messy names on the left, ordered ones on the right */}
      {[18, 40, 62].map((y, i) => (
        <g>
          <rect x="20" y={y} width="60" height="16" rx="4" fill={C.paper} stroke={C.border} stroke-width="2" />
          <rect x="26" y={y + 5} width={[44, 34, 40][i]} height="6" rx="3" fill={C.muted} opacity="0.55" />
        </g>
      ))}
      <g stroke={C.muted} stroke-width="2.5" stroke-linecap="round">
        <path d="M90 48 h16" />
        <path d="M100 42 l8 6 l-8 6" fill="none" />
      </g>
      {[18, 40, 62].map((y) => (
        <g>
          <rect x="120" y={y} width="60" height="16" rx="4" fill={C.paper} stroke={C.accent} stroke-width="2" />
          <rect x="126" y={y + 5} width="34" height="6" rx="3" fill={C.accent} opacity="0.7" />
          <rect x="164" y={y + 5} width="10" height="6" rx="3" fill={C.ok} />
        </g>
      ))}
    </Frame>
  );
}

export function SheetConvertPreview() {
  return (
    <Frame>
      {/* a comma-separated file on the left, a grid on the right */}
      <rect x="20" y="20" width="62" height="66" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
      {[28, 40, 52, 64, 76].map((y) => (
        <rect x="27" y={y} width={y === 76 ? 30 : 48} height="5" rx="2.5" fill={C.muted} opacity="0.5" />
      ))}
      <g stroke={C.muted} stroke-width="2.5" stroke-linecap="round">
        <path d="M92 47 h14" />
        <path d="M101 41 l8 6 l-8 6" fill="none" />
        <path d="M108 61 h-14" />
        <path d="M99 55 l-8 6 l8 6" fill="none" />
      </g>
      <rect x="122" y="20" width="58" height="66" rx="5" fill={C.paper} stroke={C.accent} stroke-width="2" />
      {[0, 1, 2, 3].map((r) => (
        <g>
          <rect x="128" y={27 + r * 14} width="20" height="9" rx="2" fill={r === 0 ? C.accent : C.accentSoft} />
          <rect x="152" y={27 + r * 14} width="22" height="9" rx="2" fill={r === 0 ? C.accent : C.accentSoft} />
        </g>
      ))}
    </Frame>
  );
}

export function SpreadsheetPreview() {
  const grid = (ox: number, marks: Record<number, string>) => (
    <g transform={`translate(${ox} 24)`}>
      <rect x="0" y="0" width="70" height="56" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
      {[0, 1, 2, 3].map((r) => (
        <rect x="4" y={4 + r * 13} width="62" height="10" rx="2" fill={marks[r] ?? C.accentSoft} />
      ))}
    </g>
  );
  return (
    <Frame>
      {grid(30, { 1: C.border })}
      {grid(104, { 1: C.ok, 3: C.bad })}
      <g stroke={C.muted} stroke-width="2.5" stroke-linecap="round">
        <path d="M92 52 h16" />
        <path d="M102 46 l8 6 l-8 6" fill="none" />
      </g>
    </Frame>
  );
}

export function VideoPreview() {
  return (
    <Frame>
      <rect x="30" y="24" width="94" height="60" rx="8" fill={C.accentSoft} stroke={C.border} stroke-width="2" />
      {[30, 108].map((x) =>
        [30, 46, 62, 78].map((y) => <rect x={x - 2} y={y} width="6" height="8" rx="1.5" fill={C.border} />),
      )}
      <path d="M66 40 L92 54 L66 68 Z" fill={C.accent} />
      <rect x="128" y="56" width="48" height="24" rx="6" fill={C.accent} />
      <text x="152" y="72" fill="#fff" font-size="13" font-weight="700" text-anchor="middle">
        16MB
      </text>
    </Frame>
  );
}

/** A filmstrip with a slice lifted out of the middle — the whole tool in one picture. */
export function VideoTrimPreview() {
  return (
    <Frame>
      <rect x="18" y="34" width="60" height="44" rx="5" fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
      <rect x="122" y="34" width="60" height="44" rx="5" fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
      {/* The removed middle, lifted clear of the strip and dashed. */}
      <rect
        x="84"
        y="20"
        width="32"
        height="44"
        rx="5"
        fill={C.paper}
        stroke={C.muted}
        stroke-width="2"
        stroke-dasharray="5 4"
        opacity="0.65"
      />
      <g stroke={C.border} stroke-width="2" stroke-linecap="round">
        <path d="M18 44 h60 M18 68 h60 M122 44 h60 M122 68 h60" />
      </g>
      {/* Handles at the two cut points. */}
      <g fill={C.accent}>
        <rect x="74" y="30" width="7" height="52" rx="3.5" />
        <rect x="119" y="30" width="7" height="52" rx="3.5" />
      </g>
    </Frame>
  );
}

export function VideoBlurPreview() {
  return (
    <Frame>
      <rect x="30" y="18" width="140" height="76" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      {/* A head and shoulders, with the face under a blur box. */}
      <path d="M72 94 C72 72 128 72 128 94" fill={C.accentSoft} stroke={C.accent} stroke-width="2.5" />
      <rect x="80" y="28" width="40" height="40" rx="6" fill={C.accentSoft} stroke={C.accent} stroke-width="2.5" />
      <g stroke={C.accent} stroke-width="2" stroke-linecap="round" opacity="0.55">
        <path d="M88 40 h24 M86 48 h28 M88 56 h24" />
      </g>
      <g stroke={C.muted} stroke-width="2" stroke-linecap="round">
        <path d="M44 30 h12 M144 30 h12" />
      </g>
    </Frame>
  );
}

export function VideoAnnotatePreview() {
  return (
    <Frame>
      <rect x="30" y="18" width="140" height="76" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      {/* A callout pointing at an ellipse, with an arrow across the frame. */}
      <ellipse cx="128" cy="66" rx="24" ry="15" fill="none" stroke={C.accent} stroke-width="2.5" />
      <path d="M50 82 L92 60" stroke={C.accent} stroke-width="2.5" stroke-linecap="round" />
      <path d="M92 60 L82 60 M92 60 L87 69" stroke={C.accent} stroke-width="2.5" stroke-linecap="round" />
      <rect x="44" y="26" width="56" height="18" rx="4" fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
      <path d="M52 35 h40" stroke={C.accent} stroke-width="2" stroke-linecap="round" />
    </Frame>
  );
}

export function VideoReframePreview() {
  return (
    <Frame>
      {/* A landscape frame, and the vertical window cut from it. */}
      <rect x="26" y="30" width="148" height="56" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" stroke-dasharray="5 4" />
      <rect x="84" y="14" width="40" height="88" rx="5" fill={C.accentSoft} stroke={C.accent} stroke-width="2.5" />
      <g stroke={C.muted} stroke-width="2" stroke-linecap="round">
        <path d="M70 58 h-10 M60 58 l4 -4 M60 58 l4 4" />
        <path d="M138 58 h10 M148 58 l-4 -4 M148 58 l-4 4" />
      </g>
    </Frame>
  );
}

export function VideoMutePreview() {
  return (
    <Frame>
      {/* A speaker, struck through. */}
      <path d="M62 46 h14 l20 -16 v52 l-20 -16 h-14 z" fill={C.accentSoft} stroke={C.accent} stroke-width="2.5" stroke-linejoin="round" />
      <g stroke={C.muted} stroke-width="2.5" stroke-linecap="round">
        <path d="M112 44 l24 24 M136 44 l-24 24" />
      </g>
    </Frame>
  );
}

export function ExtractAudioPreview() {
  return (
    <Frame>
      {/* A film frame, and the waveform lifted out of it. */}
      <rect x="28" y="30" width="60" height="52" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M40 30 v52 M76 30 v52" stroke={C.border} stroke-width="2" />
      <path d="M96 56 h10 M101 51 l5 5 -5 5" stroke={C.muted} stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none" />
      <g stroke={C.accent} stroke-width="3" stroke-linecap="round">
        <path d="M120 50 v12 M130 40 v32 M140 46 v20 M150 34 v44 M160 48 v16 M170 43 v26" />
      </g>
    </Frame>
  );
}

export function VideoSpeedPreview() {
  return (
    <Frame>
      {/* A timeline with one stretch running fast, and the double chevron for it. */}
      <rect x="26" y="70" width="148" height="18" rx="4" fill={C.paper} stroke={C.border} stroke-width="2" />
      <rect x="78" y="70" width="52" height="18" rx="3" fill={C.accentSoft} stroke={C.accent} stroke-width="2.5" />
      <g fill={C.accent}>
        <path d="M76 26 l24 18 -24 18 z" />
        <path d="M102 26 l24 18 -24 18 z" />
      </g>
    </Frame>
  );
}

export function VideoGifPreview() {
  return (
    <Frame>
      {/* A strip of frames becoming one looping picture. */}
      <g fill={C.paper} stroke={C.border} stroke-width="2">
        <rect x="24" y="36" width="30" height="40" rx="3" />
        <rect x="46" y="32" width="30" height="40" rx="3" />
      </g>
      <path d="M86 56 h12 M93 51 l5 5 -5 5" stroke={C.muted} stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none" />
      <rect x="108" y="26" width="68" height="60" rx="6" fill={C.accentSoft} stroke={C.accent} stroke-width="2.5" />
      <path d="M130 56 a12 12 0 1 1 12 12" stroke={C.accent} stroke-width="2.5" stroke-linecap="round" fill="none" />
      <path d="M142 62 l0 6 6 0" stroke={C.accent} stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none" />
    </Frame>
  );
}

export function VideoFramePreview() {
  return (
    <Frame>
      {/* A film strip with one frame lifted out as a picture. */}
      <rect x="22" y="30" width="78" height="44" rx="4" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M48 30 v44 M74 30 v44" stroke={C.border} stroke-width="2" />
      <rect x="50" y="34" width="22" height="36" fill={C.accentSoft} />
      <path d="M104 52 h12 M111 47 l5 5 -5 5" stroke={C.muted} stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none" />
      {pictureGlyph(122, 26, 58, 52)}
    </Frame>
  );
}

export function VideoSplitPreview() {
  return (
    <Frame>
      {/* One strip cut into three. */}
      <rect x="22" y="40" width="46" height="26" rx="4" fill={C.accentSoft} stroke={C.accent} stroke-width="2.5" />
      <rect x="77" y="40" width="46" height="26" rx="4" fill={C.accentSoft} stroke={C.accent} stroke-width="2.5" />
      <rect x="132" y="40" width="46" height="26" rx="4" fill={C.accentSoft} stroke={C.accent} stroke-width="2.5" />
      <g stroke={C.muted} stroke-width="2" stroke-dasharray="3 3">
        <path d="M72.5 28 v50 M127.5 28 v50" />
      </g>
    </Frame>
  );
}

export function VideoJoinPreview() {
  return (
    <Frame>
      {/* Two strips meeting in one. */}
      <rect x="22" y="22" width="50" height="22" rx="4" fill={C.paper} stroke={C.border} stroke-width="2" />
      <rect x="22" y="62" width="50" height="22" rx="4" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M78 33 C92 33 92 53 104 53 M78 73 C92 73 92 53 104 53" stroke={C.muted} stroke-width="2.5" stroke-linecap="round" fill="none" />
      <rect x="110" y="42" width="70" height="22" rx="4" fill={C.accentSoft} stroke={C.accent} stroke-width="2.5" />
      <path d="M145 42 v22" stroke={C.accent} stroke-width="2" />
    </Frame>
  );
}

export function PassportPreview() {
  return (
    <Frame>
      <rect x="66" y="18" width="68" height="72" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <circle cx="100" cy="46" r="15" fill={C.accentSoft} stroke={C.accent} stroke-width="2.5" />
      <path d="M78 84 C78 66 122 66 122 84" fill={C.accentSoft} stroke={C.accent} stroke-width="2.5" />
      {/* corner crop marks */}
      <g stroke={C.muted} stroke-width="2.5" stroke-linecap="round">
        <path d="M60 24 v-8 h8" />
        <path d="M140 24 v-8 h-8" />
        <path d="M60 84 v8 h8" />
        <path d="M140 84 v8 h-8" />
      </g>
    </Frame>
  );
}

export function DocScanPreview() {
  return (
    <Frame>
      <rect x="44" y="18" width="74" height="72" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      {[30, 42, 54, 66, 78].map((y, i) => (
        <rect x="54" y={y} width={i % 2 ? 40 : 54} height="6" rx="3" fill={C.border} />
      ))}
      {/* Clean-up badge + scan glow */}
      <rect x="118" y="40" width="40" height="40" rx="8" fill={C.accent} />
      <text x="138" y="70" fill="#fff" font-size="30" font-weight="700" text-anchor="middle">
        A
      </text>
      <path d="M44 30 h74" stroke={C.accent} stroke-width="3" stroke-linecap="round" opacity="0.9" />
    </Frame>
  );
}


export function MousePreview() {
  return (
    <Frame>
      {/* Mouse body, split into left and right buttons */}
      <rect x="72" y="14" width="56" height="76" rx="26" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M72 40 V40 A26 26 0 0 1 98 14 V40 Z" fill={C.accent} />
      <path d="M102 14 A26 26 0 0 1 128 40 V40 H102 Z" fill={C.accentSoft} />
      <line x1="100" y1="14" x2="100" y2="40" stroke={C.border} stroke-width="2" />
      <line x1="72" y1="40" x2="128" y2="40" stroke={C.border} stroke-width="2" />
      {/* Scroll wheel */}
      <rect x="95" y="20" width="10" height="18" rx="5" fill={C.fg} />
      {/* Scroll arrows */}
      <g stroke={C.accent} stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M143 34 l7 -7 l7 7" />
        <path d="M143 64 l7 7 l7 -7" />
        <path d="M150 30 v40" opacity="0.35" />
      </g>
      {/* Click ripples */}
      <g stroke={C.accent} stroke-width="2.5" fill="none" opacity="0.55">
        <path d="M44 30 a16 16 0 0 0 0 44" />
        <path d="M32 22 a28 28 0 0 0 0 60" opacity="0.5" />
      </g>
    </Frame>
  );
}

export function KeyboardPreview() {
  const rows = [
    { y: 26, keys: 9, x: 20 },
    { y: 44, keys: 9, x: 26 },
    { y: 62, keys: 8, x: 32 },
  ];
  return (
    <Frame>
      <rect x="10" y="16" width="180" height="72" rx="8" fill={C.paper} stroke={C.border} stroke-width="2" />
      {rows.map((r) =>
        Array.from({ length: r.keys }, (_, i) => (
          <rect
            x={r.x + i * 17}
            y={r.y}
            width="14"
            height="14"
            rx="3"
            fill={i === 3 && r.y === 44 ? C.accent : C.accentSoft}
            stroke={C.border}
            stroke-width="1.5"
          />
        )),
      )}
      {/* Spacebar */}
      <rect x="62" y="76" width="76" height="9" rx="3" fill={C.accentSoft} stroke={C.border} stroke-width="1.5" />
      {/* A pressed key popping up */}
      <rect x="77" y="36" width="14" height="14" rx="3" fill={C.accent} />
      <g stroke={C.accent} stroke-width="2.5" stroke-linecap="round" opacity="0.8">
        <path d="M84 30 v-6" />
        <path d="M76 33 l-4 -5" />
        <path d="M92 33 l4 -5" />
      </g>
    </Frame>
  );
}

export function RulerPreview() {
  return (
    <Frame>
      <rect x="14" y="34" width="172" height="40" rx="5" fill={C.accentSoft} stroke={C.border} stroke-width="2" />
      {Array.from({ length: 18 }, (_, i) => {
        const major = i % 5 === 0;
        return (
          <line
            x1={24 + i * 9}
            y1="34"
            x2={24 + i * 9}
            y2={major ? 56 : 46}
            stroke={C.fg}
            stroke-width={major ? 2 : 1.4}
          />
        );
      })}
      {[0, 1, 2, 3].map((n) => (
        <text x={25 + n * 45} y="70" fill={C.muted} font-size="11" font-weight="600">
          {n}
        </text>
      ))}
      {/* Measuring line */}
      <line x1="24" y1="26" x2="114" y2="26" stroke={C.accent} stroke-width="3" stroke-linecap="round" />
      <circle cx="24" cy="26" r="4" fill={C.accent} />
      <circle cx="114" cy="26" r="4" fill={C.accent} />
    </Frame>
  );
}

export function StreamTimerPreview() {
  return (
    <Frame>
      {/* The display window, as it would be captured into a scene */}
      <rect x="18" y="14" width="164" height="76" rx="6" fill={C.fg} stroke={C.border} stroke-width="2" />
      <text x="100" y="40" fill={C.paper} font-size="12" font-weight="600" text-anchor="middle" opacity="0.85">
        Back in
      </text>
      <text x="100" y="70" fill={C.paper} font-size="26" font-weight="700" text-anchor="middle">
        5:00
      </text>
      {/* The bell that ends it */}
      <g transform="translate(150 60)">
        <path
          d="M0 12 a10 10 0 0 1 -6 -9 v-4 a6 6 0 0 1 12 0 v4 a10 10 0 0 1 -6 9 z"
          fill={C.accent}
        />
        <path d="M-2 14 a2 2 0 0 0 4 0" fill={C.accent} />
      </g>
    </Frame>
  );
}

export function WorldClockPreview() {
  // Three clocks, each with its hours across the home day: green for the
  // working day, soft for the edges, plain for night, and one planned column.
  const rows: { time: string; bands: ('w' | 'e' | 'n')[] }[] = [
    { time: '19:30', bands: ['e', 'e', 'w', 'w', 'w', 'w', 'e', 'e', 'e', 'n'] },
    { time: '10:00', bands: ['n', 'n', 'n', 'e', 'w', 'w', 'w', 'w', 'w', 'w'] },
    { time: '15:00', bands: ['n', 'e', 'w', 'w', 'w', 'w', 'w', 'w', 'e', 'e'] },
  ];
  const fill = { w: C.ok, e: C.accentSoft, n: C.border };
  return (
    <Frame>
      {rows.map((row, r) => (
        <g transform={`translate(0 ${14 + r * 28})`}>
          <text x="14" y="16" fill={C.fg} font-size="13" font-weight="700">
            {row.time}
          </text>
          {row.bands.map((b, i) => (
            <rect x={62 + i * 12.5} y="4" width="11" height="16" rx="2" fill={fill[b]} opacity={b === 'w' ? 0.75 : 1} />
          ))}
        </g>
      ))}
      {/* The planned hour, the same column in every row */}
      <rect x="135.5" y="15" width="14" height="74" rx="3" fill="none" stroke={C.accent} stroke-width="2.5" />
    </Frame>
  );
}

export function PdfPreview() {
  return (
    <Frame>
      {/* Document, with the folded corner that reads as "a page" */}
      <path
        d="M56 16 h44 l22 22 v50 a4 4 0 0 1 -4 4 H56 a4 4 0 0 1 -4 -4 V20 a4 4 0 0 1 4 -4 z"
        fill={C.paper}
        stroke={C.border}
        stroke-width="2"
      />
      <path d="M100 16 v22 h22" fill="none" stroke={C.border} stroke-width="2" />
      {/* Text lines on the page */}
      <g stroke={C.muted} stroke-width="2.5" stroke-linecap="round" opacity="0.55">
        <path d="M62 50 h44" />
        <path d="M62 60 h44" />
        <path d="M62 70 h30" />
      </g>
      <text x="66" y="86" fill={C.accent} font-size="12" font-weight="700">
        PDF
      </text>
      {/* Compressing inward */}
      <g stroke={C.accent} stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M40 44 l8 8 l-8 8" />
        <path d="M160 44 l-8 8 l8 8" />
      </g>
      {/* The outcome the user actually asked for */}
      <rect x="128" y="64" width="56" height="24" rx="6" fill={C.accent} />
      <text x="156" y="80" fill="#fff" font-size="12" font-weight="700" text-anchor="middle">
        200KB
      </text>
    </Frame>
  );
}

export function CameraMicPreview() {
  return (
    <Frame>
      {/* Webcam body */}
      <rect x="20" y="26" width="86" height="56" rx="10" fill={C.paper} stroke={C.border} stroke-width="2" />
      {/* Lens */}
      <circle cx="52" cy="54" r="17" fill={C.accentSoft} stroke={C.accent} stroke-width="2.5" />
      <circle cx="52" cy="54" r="7" fill={C.accent} />
      {/* Recording-free tally: a live dot, not a record button */}
      <circle cx="94" cy="36" r="3.5" fill={C.ok} />
      {/* Microphone capsule */}
      <rect x="122" y="24" width="16" height="30" rx="8" fill={C.accent} />
      <path d="M116 46 a14 14 0 0 0 28 0" fill="none" stroke={C.accent} stroke-width="3" stroke-linecap="round" />
      <path d="M130 60 v8" stroke={C.accent} stroke-width="3" stroke-linecap="round" />
      {/* Level meter, mid-signal */}
      <g stroke-linecap="round" stroke-width="4">
        <path d="M114 80 h52" stroke={C.border} />
        <path d="M114 80 h34" stroke={C.ok} />
      </g>
    </Frame>
  );
}

export function RandomWordPreview() {
  const tiles = [
    { x: 22, letter: 'W' },
    { x: 62, letter: 'O' },
    { x: 102, letter: 'R' },
    { x: 142, letter: 'D' },
  ];
  return (
    <Frame>
      {/* Letter tiles, the shape every word game shares */}
      {tiles.map((tile, i) => (
        <>
          <rect
            x={tile.x}
            y={i === 1 ? 30 : 38}
            width="36"
            height="36"
            rx="7"
            fill={i === 1 ? C.accent : C.paper}
            stroke={i === 1 ? C.accent : C.border}
            stroke-width="2"
          />
          <text
            x={tile.x + 18}
            y={(i === 1 ? 30 : 38) + 25}
            fill={i === 1 ? '#fff' : C.fg}
            font-size="19"
            font-weight="700"
            text-anchor="middle"
          >
            {tile.letter}
          </text>
        </>
      ))}
      {/* Shuffle: the tile above is mid-swap, so the scene reads as random */}
      <g stroke={C.accent} stroke-width="2.5" stroke-linecap="round" fill="none">
        <path d="M70 22 a14 10 0 0 1 28 0" />
        <path d="M98 22 l-5 -5 M98 22 l-5 5" />
      </g>
    </Frame>
  );
}

export function PdfPasswordPreview() {
  return (
    <Frame>
      {/* The document, with the page-fold corner the other PDF scenes use */}
      <path
        d="M40 12 h34 l18 18 v60 a4 4 0 0 1 -4 4 h-48 a4 4 0 0 1 -4 -4 V16 a4 4 0 0 1 4 -4 z"
        fill={C.paper}
        stroke={C.border}
        stroke-width="2"
      />
      <path d="M74 12 v18 h18" fill="none" stroke={C.border} stroke-width="2" />
      {/* Lines of text, fading out: what a reader without the password gets */}
      <g stroke={C.muted} stroke-width="2.5" stroke-linecap="round">
        <path d="M48 44 h30" opacity="0.5" />
        <path d="M48 54 h30" opacity="0.32" />
        <path d="M48 64 h18" opacity="0.18" />
      </g>
      {/* The padlock, closed, sitting over the document's edge */}
      <rect x="92" y="52" width="44" height="34" rx="6" fill={C.accent} />
      <path
        d="M101 52 v-9 a13 13 0 0 1 26 0 v9"
        fill="none"
        stroke={C.accent}
        stroke-width="6"
        stroke-linecap="round"
      />
      <circle cx="114" cy="66" r="4.5" fill={C.paper} />
      <path d="M114 69 v6" stroke={C.paper} stroke-width="3" stroke-linecap="round" />
      {/* The key, as the thing that opens it rather than a second decoration */}
      <g stroke={C.accent} stroke-width="3" stroke-linecap="round" fill="none" opacity="0.75">
        <circle cx="160" cy="34" r="9" />
        <path d="M160 43 v26" />
        <path d="M160 57 h9" />
        <path d="M160 65 h7" />
      </g>
    </Frame>
  );
}

export function PdfMergePreview() {
  return (
    <Frame>
      {/* Two separate documents on the left, overlapping so they read as a pile */}
      <rect x="16" y="30" width="40" height="52" rx="4" fill={C.paper} stroke={C.border} stroke-width="2" />
      <rect x="34" y="20" width="40" height="52" rx="4" fill={C.paper} stroke={C.border} stroke-width="2" />
      <g stroke={C.muted} stroke-width="2.5" stroke-linecap="round" opacity="0.55">
        <path d="M42 34 h24" />
        <path d="M42 44 h24" />
        <path d="M42 54 h14" />
      </g>
      {/* Becoming one */}
      <g stroke={C.accent} stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M84 51 h26" />
        <path d="M103 44 l7 7 l-7 7" />
      </g>
      {/* The single document that comes out, with the page-fold corner */}
      <path
        d="M124 14 h32 l16 16 v56 a4 4 0 0 1 -4 4 h-44 a4 4 0 0 1 -4 -4 V18 a4 4 0 0 1 4 -4 z"
        fill={C.accentSoft}
        stroke={C.accent}
        stroke-width="2"
      />
      <path d="M156 14 v16 h16" fill="none" stroke={C.accent} stroke-width="2" />
      <g stroke={C.accent} stroke-width="2.5" stroke-linecap="round" opacity="0.7">
        <path d="M132 46 h28" />
        <path d="M132 56 h28" />
        <path d="M132 66 h18" />
      </g>
    </Frame>
  );
}

export function ScreenshotStitchPreview() {
  /** A screenshot: a bar of interface at the top, then lines of content. */
  const shot = (x: number, y: number) => (
    <>
      <rect x={x} y={y} width="34" height="34" rx="4" fill={C.paper} stroke={C.border} stroke-width="2" />
      <rect x={x} y={y} width="34" height="6" rx="4" fill={C.accent} opacity="0.5" />
      <g stroke={C.muted} stroke-width="2" stroke-linecap="round" opacity="0.55">
        <path d={`M${x + 6} ${y + 15} h22`} />
        <path d={`M${x + 6} ${y + 22} h22`} />
        <path d={`M${x + 6} ${y + 29} h12`} />
      </g>
    </>
  );

  return (
    <Frame>
      {/* Three overlapping captures, stepped to read as a scroll down the page */}
      {shot(10, 8)}
      {shot(22, 30)}
      {shot(34, 52)}

      <g stroke={C.accent} stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M84 51 h26" />
        <path d="M103 44 l7 7 l-7 7" />
      </g>

      {/* One tall capture: the interface bar survives once, at the top */}
      <rect x="128" y="6" width="44" height="92" rx="5" fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
      <rect x="128" y="6" width="44" height="7" rx="5" fill={C.accent} />
      <g stroke={C.accent} stroke-width="2" stroke-linecap="round" opacity="0.7">
        <path d="M136 22 h28" />
        <path d="M136 30 h28" />
        <path d="M136 45 h28" />
        <path d="M136 53 h28" />
        <path d="M136 68 h28" />
        <path d="M136 76 h18" />
      </g>
      {/* Where the joins landed, drawn faintly because they are meant to vanish */}
      <g stroke={C.accent} stroke-width="1" stroke-dasharray="3 3" opacity="0.5">
        <path d="M130 37 h40" />
        <path d="M130 60 h40" />
      </g>
    </Frame>
  );
}


export function FontCoveragePreview() {
  // Glyph cells: two the font has, one it does not. The empty outlined box is
  // the "tofu" a browser draws for a missing glyph, so it needs no text of its
  // own to be recognised — which matters, because a preview that relied on real
  // Devanagari or a rupee sign would render as tofu itself on a machine missing
  // the font, right on the page telling you about missing fonts.
  const cell = (x: number, has: boolean) => (
    <>
      <rect
        x={x}
        y={38}
        width="24"
        height="28"
        rx="4"
        fill={has ? C.accentSoft : 'none'}
        stroke={has ? C.accent : C.muted}
        stroke-width="2"
        stroke-dasharray={has ? undefined : '3 3'}
      />
      <Show when={has}>
        <g stroke={C.accent} stroke-width="3" stroke-linecap="round">
          <path d={`M${x + 7} ${60} L${x + 12} ${44} L${x + 17} ${60}`} fill="none" />
          <path d={`M${x + 9} ${54} h6`} />
        </g>
      </Show>
    </>
  );

  const verdict = (y: number, ok: boolean) => (
    <>
      <circle cx="136" cy={y} r="9" fill={ok ? C.ok : C.bad} opacity="0.18" />
      <g stroke={ok ? C.ok : C.bad} stroke-width="2.5" stroke-linecap="round" fill="none">
        {ok ? (
          <path d="M131.5 40 l3.5 3.5 l6 -7" />
        ) : (
          <>
            <path d="M132.5 60.5 l7 7" />
            <path d="M139.5 60.5 l-7 7" />
          </>
        )}
      </g>
      <rect x="152" y={y - 4} width="38" height="8" rx="4" fill={C.border} />
    </>
  );

  return (
    <Frame>
      <rect x="8" y="28" width="92" height="48" rx="7" fill={C.paper} stroke={C.border} stroke-width="2" />
      {cell(14, true)}
      {cell(42, true)}
      {cell(70, false)}

      <g stroke={C.accent} stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M106 52 h10" />
        <path d="M111 46 l6 6 l-6 6" />
      </g>

      {verdict(42, true)}
      {verdict(64, false)}
    </Frame>
  );
}


export function FontStylePreview() {
  // The same letter three times, at three stroke weights. Drawn as strokes
  // rather than set as text: a <text> element here would render in whatever
  // face the viewer happens to have, which is the one thing this illustration
  // cannot afford to leave to chance.
  const letterA = (x: number, thickness: number, colour: string) => (
    <g stroke={colour} stroke-width={thickness} stroke-linecap="round" stroke-linejoin="round" fill="none">
      <path d={`M${x + 6} 68 L${x + 18} 34 L${x + 30} 68`} />
      <path d={`M${x + 11} 56 h14`} />
    </g>
  );

  const card = (x: number, thickness: number, chosen: boolean) => (
    <>
      <rect
        x={x}
        y={22}
        width="36"
        height="60"
        rx="6"
        fill={chosen ? C.accentSoft : C.paper}
        stroke={chosen ? C.accent : C.border}
        stroke-width="2"
      />
      {letterA(x, thickness, chosen ? C.accent : C.muted)}
    </>
  );

  return (
    <Frame>
      {card(14, 3, false)}
      {card(62, 7, true)}
      {card(110, 12, false)}

      {/* The chosen one, marked. */}
      <circle cx="98" cy="28" r="9" fill={C.ok} />
      <path d="M93.5 28 l3 3 l6 -6.5" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round" />

      {/* Trait readout beside the row */}
      <g fill={C.border}>
        <rect x="156" y="34" width="32" height="6" rx="3" />
        <rect x="156" y="48" width="24" height="6" rx="3" />
        <rect x="156" y="62" width="30" height="6" rx="3" />
      </g>
      <circle cx="150" cy="37" r="3" fill={C.ok} />
      <circle cx="150" cy="51" r="3" fill={C.ok} />
      <circle cx="150" cy="65" r="3" fill={C.bad} />
    </Frame>
  );
}

export function ImageToPdfPreview() {
  return (
    <Frame>
      {/* A small stack of photographs on the left */}
      <rect x="14" y="34" width="46" height="34" rx="5" fill={C.accentSoft} stroke={C.border} stroke-width="2" />
      <rect x="22" y="26" width="46" height="34" rx="5" fill={C.accentSoft} stroke={C.border} stroke-width="2" />
      <circle cx="35" cy="37" r="4" fill={C.accent} />
      <path d="M26 55 L38 43 L46 50 L54 42 L64 55 Z" fill={C.accent} opacity="0.45" />
      {/* Becoming one document */}
      <g stroke={C.accent} stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M80 51 h26" />
        <path d="M99 44 l7 7 l-7 7" />
      </g>
      {/* The PDF page, with the picture sitting inside its margin */}
      <path
        d="M124 14 h32 l16 16 v56 a4 4 0 0 1 -4 4 h-44 a4 4 0 0 1 -4 -4 V18 a4 4 0 0 1 4 -4 z"
        fill={C.paper}
        stroke={C.accent}
        stroke-width="2"
      />
      <path d="M156 14 v16 h16" fill="none" stroke={C.accent} stroke-width="2" />
      <rect x="131" y="40" width="34" height="26" rx="3" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
      <circle cx="139" cy="48" r="3" fill={C.accent} />
      <path d="M134 62 L143 53 L149 58 L155 51 L162 62 Z" fill={C.accent} opacity="0.5" />
    </Frame>
  );
}

export function MermaidEditorPreview() {
  return (
    <Frame>
      {/* The source: a line of text with an arrow in it */}
      <rect x="14" y="14" width="66" height="76" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
      <g font-family="monospace" font-size="10" font-weight="700">
        <text x="21" y="32" fill={C.accent}>graph</text>
        <text x="21" y="50" fill={C.muted}>A</text>
        <text x="31" y="50" fill={C.accent}>--&gt;</text>
        <text x="55" y="50" fill={C.muted}>B</text>
        <text x="21" y="68" fill={C.muted}>A</text>
        <text x="31" y="68" fill={C.accent}>--&gt;</text>
        <text x="55" y="68" fill={C.muted}>C</text>
      </g>
      <g stroke={C.accent} stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M90 51 h20" />
        <path d="M103 44 l7 7 l-7 7" />
      </g>
      {/* Drawn as the diagram it describes */}
      <rect x="138" y="14" width="34" height="20" rx="5" fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
      <rect x="120" y="70" width="30" height="20" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
      <rect x="160" y="70" width="30" height="20" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
      <g stroke={C.muted} stroke-width="2" fill="none" stroke-linecap="round">
        <path d="M150 34 L137 68" />
        <path d="M160 34 L173 68" />
      </g>
    </Frame>
  );
}

export function MarkdownToPdfPreview() {
  return (
    <Frame>
      {/* The source, shown as the Markdown it is: hashes and a dash */}
      <rect x="14" y="14" width="66" height="76" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
      <g fill={C.accent} font-family="monospace" font-size="11" font-weight="700">
        <text x="22" y="34">#</text>
        <text x="22" y="52">##</text>
        <text x="22" y="70">-</text>
      </g>
      <g fill={C.muted} opacity="0.55">
        <rect x="34" y="27" width="36" height="6" rx="3" />
        <rect x="40" y="45" width="30" height="5" rx="2.5" />
        <rect x="32" y="63" width="38" height="5" rx="2.5" />
        <rect x="32" y="74" width="26" height="5" rx="2.5" />
      </g>
      {/* Becoming a laid-out page */}
      <g stroke={C.accent} stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M90 51 h24" />
        <path d="M107 44 l7 7 l-7 7" />
      </g>
      {/* The PDF, with the same structure set as type */}
      <path
        d="M126 14 h32 l16 16 v56 a4 4 0 0 1 -4 4 h-44 a4 4 0 0 1 -4 -4 V18 a4 4 0 0 1 4 -4 z"
        fill={C.paper}
        stroke={C.accent}
        stroke-width="2"
      />
      <path d="M158 14 v16 h16" fill="none" stroke={C.accent} stroke-width="2" />
      <rect x="134" y="40" width="26" height="7" rx="3.5" fill={C.accent} />
      <g fill={C.muted} opacity="0.6">
        <rect x="134" y="54" width="32" height="4" rx="2" />
        <rect x="134" y="62" width="32" height="4" rx="2" />
        <rect x="134" y="70" width="20" height="4" rx="2" />
      </g>
    </Frame>
  );
}

export function WatermarkPreview() {
  return (
    <Frame>
      {/* The photograph */}
      <rect x="30" y="14" width="140" height="76" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <circle cx="54" cy="34" r="6" fill={C.accentSoft} />
      <path d="M36 78 L64 50 L82 66 L104 44 L136 78 Z" fill={C.accentSoft} />
      {/* The mark, repeated across it on the diagonal */}
      <g fill={C.accent} opacity="0.5">
        <g transform="rotate(-30 100 52)">
          <rect x="34" y="26" width="34" height="7" rx="3.5" />
          <rect x="82" y="26" width="34" height="7" rx="3.5" />
          <rect x="130" y="26" width="34" height="7" rx="3.5" />
          <rect x="58" y="48" width="34" height="7" rx="3.5" />
          <rect x="106" y="48" width="34" height="7" rx="3.5" />
          <rect x="34" y="70" width="34" height="7" rx="3.5" />
          <rect x="82" y="70" width="34" height="7" rx="3.5" />
          <rect x="130" y="70" width="34" height="7" rx="3.5" />
        </g>
      </g>
    </Frame>
  );
}

/**
 * Keyed by route KEY, not by URL: the URL differs per locale, the key does not.
 * Tools without an illustration simply have no entry — callers guard with
 * <Show when={preview}>.
 */
export function GradientGeneratorPreview() {
  return (
    <Frame>
      <defs>
        <linearGradient id="yk-prev-gradient" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color={C.accent} />
          <stop offset="1" stop-color={C.accentSoft} />
        </linearGradient>
      </defs>
      <rect x="24" y="18" width="104" height="68" rx="10" fill="url(#yk-prev-gradient)" stroke={C.border} stroke-width="2" />
      <g transform="translate(140 30)" font-family="ui-monospace, monospace" font-size="10" fill={C.muted}>
        <rect x="0" y="0" width="40" height="9" rx="2" fill={C.border} />
        <rect x="0" y="16" width="30" height="9" rx="2" fill={C.border} />
        <circle cx="8" cy="42" r="6" fill={C.accent} />
        <circle cx="26" cy="42" r="6" fill={C.accentSoft} stroke={C.border} />
      </g>
    </Frame>
  );
}

export const TOOL_PREVIEWS: Partial<Record<AnyToolKey, () => JSX.Element>> = {
  'pdf-to-text': PdfToTextPreview,
  base64: Base64Preview,
  'url-encoder': UrlEncoderPreview,
  'html-entities': HtmlEntitiesPreview,
  'hex-encoder': HexEncoderPreview,
  'base32-encoder': Base32EncoderPreview,
  'unicode-converter': UnicodeConverterPreview,
  'compound-interest': CompoundInterestPreview,
  'image-compress': ImagePreview,
  'metadata-remove': MetadataPreview,
  'spreadsheet-compare': SpreadsheetPreview,
  'video-compress': VideoPreview,
  'video-trim': VideoTrimPreview,
  'video-blur': VideoBlurPreview,
  'video-annotate': VideoAnnotatePreview,
  'video-reframe': VideoReframePreview,
  'video-mute': VideoMutePreview,
  'video-extract-audio': ExtractAudioPreview,
  'video-speed': VideoSpeedPreview,
  'video-gif': VideoGifPreview,
  'video-frame': VideoFramePreview,
  'video-split': VideoSplitPreview,
  'video-join': VideoJoinPreview,
  'passport-photo': PassportPreview,
  'document-scan': DocScanPreview,
  'mouse-test': MousePreview,
  'keyboard-test': KeyboardPreview,
  ruler: RulerPreview,
  'pdf-compress': PdfPreview,
  'camera-mic-test': CameraMicPreview,
  'random-word': RandomWordPreview,
  'pdf-merge': PdfMergePreview,
  'screenshot-stitch': ScreenshotStitchPreview,
  'screenshot-split': ScreenshotSplitPreview,
  'color-picker': ColorPickerPreview,
  'batch-rename': BatchRenamePreview,
  'sheet-convert': SheetConvertPreview,
  'font-coverage': FontCoveragePreview,
  'font-style': FontStylePreview,
  'image-to-pdf': ImageToPdfPreview,
  'image-watermark': WatermarkPreview,
  'file-inspect': FileInspectPreview,
  'image-convert': ImageConvertPreview,
  'pdf-split': PdfSplitPreview,
  'pdf-to-images': PdfToImagesPreview,
  redact: RedactPreview,
  'sheet-clean': SheetCleanPreview,
  'image-resize': ImageResizePreview,
  'image-crop': ImageCropPreview,
  'pdf-password': PdfPasswordPreview,
  'stream-timer': StreamTimerPreview,
  'world-clock': WorldClockPreview,
  'markdown-to-pdf': MarkdownToPdfPreview,
  'mermaid-editor': MermaidEditorPreview,
  'gradient-generator': GradientGeneratorPreview,
  'subnet-calculator': SubnetCalculatorPreview,
  'cidr-splitter': CidrSplitterPreview,
  'ip-range-to-cidr': IpRangeToCidrPreview,
  'ipv6-calculator': Ipv6CalculatorPreview,
  'ip-converter': IpConverterPreview,
  'number-base-converter': NumberBaseConverterPreview,
  'timestamp-converter': TimestampConverterPreview,
  'cron-helper': CronHelperPreview,
  'semver-calculator': SemverCalculatorPreview,
  'chmod-calculator': ChmodCalculatorPreview,
  'url-parser': UrlParserPreview,
  'query-string-parser': QueryStringParserPreview,
  'query-string-builder': QueryStringBuilderPreview,
  'user-agent': UserAgentPreview,
  'mime-lookup': MimeLookupPreview,
  'http-status': HttpStatusPreview,
  'request-code-generator': RequestCodeGeneratorPreview,
  'curl-converter': CurlConverterPreview,
  'http-client': HttpClientPreview,
  'http-headers-reference': HttpHeadersReferencePreview,
  'ascii-table': AsciiTablePreview,
  'git-commands': GitCommandsPreview,
  'regex-library': RegexLibraryPreview,
  'hash-generator': HashPreview,
  'file-hash': FileHashPreview,
  'jwt-decoder': JwtDecoderPreview,
  'jwt-generator': JwtGeneratorPreview,
  'totp-generator': TotpPreview,
  'rsa-key-generator': RsaKeyPreview,
  'key-pair-generator': KeyPairPreview,
  'ssh-key-generator': SshKeyPreview,
  'html-playground': HtmlPlaygroundPreview,
  'javascript-playground': JavascriptPlaygroundPreview,
  'html-to-pdf': HtmlToPdfPreview,
  'uuid-generator': UuidPreview,
  'nanoid-generator': NanoidPreview,
  'random-string': RandomStringPreview,
  'mock-json': MockJsonPreview,
  'gitignore-generator': GitignorePreview,
  'git-branch-name': BranchNamePreview,
  'conventional-commit': CommitPreview,
  'image-to-base64': ImageBase64Preview,
  'loan-calculator': LoanCalculatorPreview,
  'regex-tester': RegexTesterPreview,
  'hex-viewer': HexViewerPreview,
  'sql-insert-generator': SqlInsertGeneratorPreview,
  'css-minifier': CssMinifierPreview,
  'html-minifier': HtmlMinifierPreview,
  'html-formatter': HtmlFormatterPreview,
  'sql-formatter': SqlFormatterPreview,
  'sql-minifier': SqlMinifierPreview,
  'xml-formatter': XmlFormatterPreview,
  'xml-validator': XmlValidatorPreview,
  'yaml-formatter': YamlFormatterPreview,
  'case-converter': CaseConverterPreview,
  'slug-generator': SlugGeneratorPreview,
  rot13: Rot13Preview,
  'morse-code': MorseCodePreview,
  'regex-escape': RegexEscapePreview,
  'whitespace-visualizer': WhitespaceVisualizerPreview,
  'unicode-inspector': UnicodeInspectorPreview,
  'url-cleaner': UrlCleanerPreview,
  'sql-in-clause': SqlInClausePreview,
  'diff-checker': DiffCheckerPreview,
  'word-counter': WordCounterPreview,
  'character-counter': CharacterCounterPreview,
  'sentence-counter': SentenceCounterPreview,
  'paragraph-counter': ParagraphCounterPreview,
  'line-counter': LineCounterPreview,
  'reading-time': ReadingTimePreview,
  'text-analyzer': TextAnalyzerPreview,
  'sort-lines': SortLinesPreview,
  'remove-duplicate-lines': RemoveDuplicateLinesPreview,
  'remove-empty-lines': RemoveEmptyLinesPreview,
  'remove-extra-spaces': RemoveExtraSpacesPreview,
  'trim-whitespace': TrimWhitespacePreview,
  'reverse-lines': ReverseLinesPreview,
  'shuffle-lines': ShuffleLinesPreview,
  'line-numbers': LineNumbersPreview,
  'text-cleaner': TextCleanerPreview,
  'extract-emails': ExtractEmailsPreview,
  'extract-urls': ExtractUrlsPreview,
  'extract-phone-numbers': ExtractPhoneNumbersPreview,
  'extract-numbers': ExtractNumbersPreview,
  'find-replace': FindReplacePreview,
  'duplicate-word-finder': DuplicateWordFinderPreview,
  'repeated-phrase-finder': RepeatedPhraseFinderPreview,
  'smart-quotes': SmartQuotesPreview,
  'fancy-to-plain-text': FancyToPlainTextPreview,
  'markdown-preview': MarkdownPreviewPreview,
  'markdown-to-html': MarkdownToHtmlPreview,
  'html-to-markdown': HtmlToMarkdownPreview,
  'markdown-toc': MarkdownTocPreview,
  'markdown-link-extractor': MarkdownLinkExtractorPreview,
  'markdown-formatter': MarkdownFormatterPreview,
  'markdown-diff': MarkdownDiffPreview,
  'strip-html-tags': StripHtmlTagsPreview,
  'markdown-editor': MarkdownEditorPreview,
  'binary-converter': BinaryConverterPreview,
  'github-url-parser': GithubUrlParserPreview,
  'json-formatter': JsonFormatterPreview,
  'json-minifier': JsonMinifierPreview,
  'json-validator': JsonValidatorPreview,
  'json-escape': JsonEscapePreview,
  'json-unescape': JsonUnescapePreview,
  'json-sort-keys': JsonSortKeysPreview,
  'json-flatten': JsonFlattenPreview,
  'json-unflatten': JsonUnflattenPreview,
  'yaml-json': YamlJsonPreview,
  'json-path': JsonPathPreview,
  'json-schema': JsonSchemaPreview,
  'json-to-typescript': JsonToTypescriptPreview,
  'json-diff': JsonDiffPreview,
  'json-to-csv': JsonToCsvPreview,
  'json-viewer': JsonViewerPreview,
  'csv-to-json': CsvToJsonPreview,
  'csv-formatter': CsvFormatterPreview,
  'csv-validator': CsvValidatorPreview,
  'csv-delimiter-converter': CsvDelimiterConverterPreview,
  'csv-to-tsv': CsvToTsvPreview,
  'tsv-to-csv': TsvToCsvPreview,
  'csv-merge-columns': CsvMergeColumnsPreview,
  'csv-split-column': CsvSplitColumnPreview,
  'mock-csv': MockCsvPreview,
  'csv-analyzer': CsvAnalyzerPreview,
  'csv-chart': CsvChartPreview,
  'csv-cleaner': CsvCleanerPreview,
  'csv-duplicates': CsvDuplicatesPreview,
  'csv-missing': CsvMissingPreview,
  'csv-sort-filter': CsvSortFilterPreview,
  'statistics-calculator': StatisticsCalculatorPreview,
  'standard-deviation': StandardDeviationPreview,
  'percentile-calculator': PercentileCalculatorPreview,
  'regex-match-extractor': RegexMatchExtractorPreview,
  'regex-splitter': RegexSplitterPreview,
  'mock-data-generator': MockDataGeneratorPreview,
  'password-generator': PasswordGeneratorPreview,
  'passphrase-generator': PassphraseGeneratorPreview,
  'pin-generator': PinGeneratorPreview,
  'encrypt-text': EncryptTextPreview,
  'cpc-calculator': CpcCalculatorPreview,
  'cpm-calculator': CpmCalculatorPreview,
  'ctr-calculator': CtrCalculatorPreview,
  'roas-calculator': RoasCalculatorPreview,
  'conversion-rate': ConversionRatePreview,
  'utm-builder': UtmBuilderPreview,
  'markup-calculator': MarkupCalculatorPreview,
  'profit-margin': ProfitMarginPreview,
  'break-even-calculator': BreakEvenCalculatorPreview,
  'commission-calculator': CommissionCalculatorPreview,
  'revenue-calculator': RevenueCalculatorPreview,
  'mortgage-calculator': MortgageCalculatorPreview,
  'simple-interest': SimpleInterestPreview,
  'roi-calculator': RoiCalculatorPreview,
  'salary-calculator': SalaryCalculatorPreview,
  'freelance-rate-calculator': FreelanceRateCalculatorPreview,
  'vat-calculator': VatCalculatorPreview,
  'amount-in-words': AmountInWordsPreview,
  'octal-converter': OctalConverterPreview,
  'browser-info': BrowserInfoPreview,
  'length-converter': LengthConverterPreview,
  'weight-converter': WeightConverterPreview,
  'temperature-converter': TemperatureConverterPreview,
  'volume-converter': VolumeConverterPreview,
  'area-converter': AreaConverterPreview,
  'speed-converter': SpeedConverterPreview,
  'bytes-converter': BytesConverterPreview,
  'unit-converter': UnitConverterPreview,
  'resolution-calculator': ResolutionCalculatorPreview,
  'pace-calculator': PaceCalculatorPreview,
  'average-calculator': AverageCalculatorPreview,
  'weighted-average': WeightedAveragePreview,
  'exponent-calculator': ExponentCalculatorPreview,
  'factorial-calculator': FactorialCalculatorPreview,
  'logarithm-calculator': LogarithmCalculatorPreview,
  'modulo-calculator': ModuloCalculatorPreview,
  'prime-checker': PrimeCheckerPreview,
  'gcd-lcm': GcdLcmPreview,
  'fraction-calculator': FractionCalculatorPreview,
  'proportion-calculator': ProportionCalculatorPreview,
  'ratio-calculator': RatioCalculatorPreview,
  'quadratic-solver': QuadraticSolverPreview,
  'roman-numerals': RomanNumeralsPreview,
  'scientific-calculator': ScientificCalculatorPreview,
  'number-to-words': NumberToWordsPreview,
  'dice-roller': DiceRollerPreview,
  'random-number': RandomNumberPreview,
  'random-picker': RandomPickerPreview,
  'random-name': RandomNamePreview,
  'random-color': RandomColorPreview,
  'percentage-calculator': PercentageCalculatorPreview,
  'percentage-change': PercentageChangePreview,
  'discount-calculator': DiscountCalculatorPreview,
  'tip-calculator': TipCalculatorPreview,
  'split-bill': SplitBillPreview,
  'unit-price': UnitPricePreview,
  'bmi-calculator': BmiCalculatorPreview,
  'calorie-calculator': CalorieCalculatorPreview,
  'cagr-calculator': CagrCalculatorPreview,
  'inflation-calculator': InflationCalculatorPreview,
  'rule-of-72': RuleOf72Preview,
  'savings-goal': SavingsGoalPreview,
  'sip-calculator': SipCalculatorPreview,
  'fuel-cost-calculator': FuelCostCalculatorPreview,
  'electricity-cost-calculator': ElectricityCostCalculatorPreview,
  'date-difference': DateDifferencePreview,
  'add-days': AddDaysPreview,
  'age-calculator': AgeCalculatorPreview,
  'working-days': WorkingDaysPreview,
  'week-number': WeekNumberPreview,
  'duration-calculator': DurationCalculatorPreview,
  'time-calculator': TimeCalculatorPreview,
  'iso-8601-formatter': Iso8601FormatterPreview,
  'relative-time': RelativeTimePreview,
  'countdown-timer': CountdownTimerPreview,
  'timer': TimerPreview,
  'stopwatch': StopwatchPreview,
  'pomodoro-timer': PomodoroTimerPreview,
  'bold-text-generator': BoldTextGeneratorPreview,
  'italic-text-generator': ItalicTextGeneratorPreview,
  'cursive-text-generator': CursiveTextGeneratorPreview,
  'fancy-text-generator': FancyTextGeneratorPreview,
  'bubble-text': BubbleTextPreview,
  'small-caps-text': SmallCapsTextPreview,
  'strikethrough-text': StrikethroughTextPreview,
  'upside-down-text': UpsideDownTextPreview,
  'extract-hashtags': ExtractHashtagsPreview,
  'extract-mentions': ExtractMentionsPreview,
  'hashtag-formatter': HashtagFormatterPreview,
  'caption-formatter': CaptionFormatterPreview,
  'social-character-counter': SocialCharacterCounterPreview,
  'thread-splitter': ThreadSplitterPreview,
  'css-shadow': CssShadowPreview,
  'text-shadow-generator': TextShadowGeneratorPreview,
  'border-radius': BorderRadiusPreview,
  'glassmorphism-generator': GlassmorphismGeneratorPreview,
  'neumorphism-generator': NeumorphismGeneratorPreview,
  'neo-brutalism-generator': NeoBrutalismGeneratorPreview,
  'css-button-generator': CssButtonGeneratorPreview,
  'px-to-rem': PxToRemPreview,
  'clamp-generator': ClampGeneratorPreview,
  'type-scale': TypeScalePreview,
  'viewport-calculator': ViewportCalculatorPreview,
  'spacing-calculator': SpacingCalculatorPreview,
  'grid-calculator': GridCalculatorPreview,
  'golden-ratio': GoldenRatioPreview,
  'aspect-ratio': AspectRatioPreview,
  'dpi-calculator': DpiCalculatorPreview,
  'contrast-checker': ContrastCheckerPreview,
  'palette-generator': PaletteGeneratorPreview,
  'lorem-ipsum': LoremIpsumPreview,
  'css-formatter': CssFormatterPreview,
  'css-pattern-generator': CssPatternGeneratorPreview,
  'css-blob-generator': CssBlobGeneratorPreview,
  'background-generator': BackgroundGeneratorPreview,
  'qr-generator': QrGeneratorPreview,
  'wifi-qr': WifiQrPreview,
  'vcard-qr': VcardQrPreview,
  'qr-scanner': QrScannerPreview,
  'barcode-generator': BarcodeGeneratorPreview,
  'ean-barcode': EanBarcodePreview,
  'upc-barcode': UpcBarcodePreview,
  'invoice-generator': InvoiceGeneratorPreview,
  'quote-generator': QuoteGeneratorPreview,
  'proforma-invoice': ProformaInvoicePreview,
  'receipt-generator': ReceiptGeneratorPreview,
  'bill-generator': BillGeneratorPreview,
  'credit-note': CreditNotePreview,
  'encrypt-file': EncryptFilePreview,
  'file-size-analyzer': FileSizeAnalyzerPreview,
  'duplicate-files': DuplicateFilesPreview,
  'file-compare': FileComparePreview,
  'zip-tool': ZipToolPreview,
  'zip-create': ZipCreatePreview,
  'exif-viewer': ExifViewerPreview,
  'text-redactor': TextRedactorPreview,
  'packing-slip': PackingSlipPreview,
  'purchase-order': PurchaseOrderPreview,
  'expense-report': ExpenseReportPreview,
  'invoice-hours': InvoiceHoursPreview,
  'grayscale-image': GrayscaleImagePreview,
  'sepia-filter': SepiaFilterPreview,
  'invert-image': InvertImagePreview,
  'blur-image': BlurImagePreview,
  'sharpen-image': SharpenImagePreview,
  'posterize-image': PosterizeImagePreview,
  'threshold-image': ThresholdImagePreview,
  'image-flip': ImageFlipPreview,
  'image-rotate': ImageRotatePreview,
  'rounded-corners': RoundedCornersPreview,
  'circle-crop': CircleCropPreview,
  'image-border': ImageBorderPreview,
  'image-split': ImageSplitPreview,
  'image-combine': ImageCombinePreview,
  'image-dimensions': ImageDimensionsPreview,
  'image-compare': ImageComparePreview,
  'image-viewer': ImageViewerPreview,
  'image-to-ascii': ImageToAsciiPreview,
  'image-redact': ImageRedactPreview,
  'image-to-ico': ImageToIcoPreview,
  'webcam-photo': WebcamPhotoPreview,
  'meme-generator': MemeGeneratorPreview,
  'solarize-image': SolarizeImagePreview,
  'gamma-correction': GammaCorrectionPreview,
  'hue-shift': HueShiftPreview,
  'vignette-effect': VignetteEffectPreview,
  'duotone-generator': DuotoneGeneratorPreview,
  'colorize-image': ColorizeImagePreview,
  'image-color-blindness': ImageColorBlindnessPreview,
  'emboss-image': EmbossImagePreview,
  'edge-detection': EdgeDetectionPreview,
  'film-grain': FilmGrainPreview,
  'image-pixelate': ImagePixelatePreview,
  'halftone-generator': HalftoneGeneratorPreview,
  'photo-to-sketch': PhotoToSketchPreview,
  'image-effects': ImageEffectsPreview,
  'pdf-delete-pages': PdfDeletePagesPreview,
  'pdf-extract': PdfExtractPreview,
  'pdf-extract-odd-even': PdfExtractOddEvenPreview,
  'pdf-reorder': PdfReorderPreview,
  'pdf-rotate': PdfRotatePreview,
  'pdf-reverse': PdfReversePreview,
  'pdf-duplicate': PdfDuplicatePreview,
  'pdf-interleave': PdfInterleavePreview,
  'pdf-delete-blank': PdfDeleteBlankPreview,
  'pdf-page-numbers': PdfPageNumbersPreview,
  'pdf-bates': PdfBatesPreview,
  'pdf-header-footer': PdfHeaderFooterPreview,
  'pdf-add-date': PdfAddDatePreview,
  'pdf-watermark': PdfWatermarkPreview,
  'pdf-margins': PdfMarginsPreview,
  'pdf-resize': PdfResizePreview,
  'pdf-crop': PdfCropPreview,
  'pdf-n-up': PdfNUpPreview,
  'pdf-booklet': PdfBookletPreview,
  'pdf-inspector': PdfInspectorPreview,
  'pdf-page-counter': PdfPageCounterPreview,
  'pdf-page-dimensions': PdfPageDimensionsPreview,
  'pdf-fonts': PdfFontsPreview,
  'pdf-attachments': PdfAttachmentsPreview,
  'pdf-version': PdfVersionPreview,
  'pdf-color-space': PdfColorSpacePreview,
  'pdf-size-analyzer': PdfSizeAnalyzerPreview,
  'pdf-word-counter': PdfWordCounterPreview,
  'pdf-remove-metadata': PdfRemoveMetadataPreview,
  'pdf-flatten': PdfFlattenPreview,
  'pdf-viewer': PdfViewerPreview,
  'pdf-presentation': PdfPresentationPreview,
  'pdf-screenshot': PdfScreenshotPreview,
  'pdf-compare': PdfComparePreview,
  'pdf-to-html': PdfToHtmlPreview,
  'pdf-to-webp': PdfToWebpPreview,
  'text-to-pdf': TextToPdfPreview,
  'pdf-sign': PdfSignPreview,
  'pdf-annotate': PdfAnnotatePreview,
  'pdf-editor': PdfEditorPreview,
  'audio-converter': AudioConverterPreview,
  'audio-trimmer': AudioTrimmerPreview,
  'audio-volume': AudioVolumePreview,
  'normalize-audio': NormalizeAudioPreview,
  'audio-fade': AudioFadePreview,
  'reverse-audio': ReverseAudioPreview,
  'stereo-to-mono': StereoToMonoPreview,
  'audio-speed': AudioSpeedPreview,
  'audio-tempo': AudioTempoPreview,
  'audio-pitch': AudioPitchPreview,
  'remove-silence': RemoveSilencePreview,
  'audio-joiner': AudioJoinerPreview,
  'audio-inspector': AudioInspectorPreview,
  'audio-waveform': AudioWaveformPreview,
  'audio-spectrogram': AudioSpectrogramPreview,
  'tone-generator': ToneGeneratorPreview,
  'frequency-sweep': FrequencySweepPreview,
  'dtmf-generator': DtmfGeneratorPreview,
  'binaural-beats': BinauralBeatsPreview,
  'noise-generator': NoiseGeneratorPreview,
  'metronome': MetronomePreview,
  'video-inspector': VideoInspectorPreview,
  'video-converter': VideoConverterPreview,
  'video-rotate': VideoRotatePreview,
  'video-resize': VideoResizePreview,
  'video-crop': VideoCropPreview,
  'video-thumbnails': VideoThumbnailsPreview,
  'gif-maker': GifMakerPreview,
  'gif-frames': GifFramesPreview,
  'voice-recorder': VoiceRecorderPreview,
  'webcam-recorder': WebcamRecorderPreview,
  'screen-recorder': ScreenRecorderPreview,
  'og-image-maker': OgImageMakerPreview,
  'instagram-post-image': InstagramPostImagePreview,
  'instagram-story-image': InstagramStoryImagePreview,
  'linkedin-banner-image': LinkedinBannerImagePreview,
  'linkedin-post-image': LinkedinPostImagePreview,
  'x-header-image': XHeaderImagePreview,
  'x-post-image': XPostImagePreview,
  'youtube-banner-image': YoutubeBannerImagePreview,
  'youtube-thumbnail-image': YoutubeThumbnailImagePreview,
  'social-image-maker': SocialImageMakerPreview,
  'social-image-resizer': SocialImageResizerPreview,
  'profile-picture-maker': ProfilePictureMakerPreview,
  'browser-mockup': BrowserMockupPreview,
  'macos-window-frame': MacosWindowFramePreview,
  'windows-window-frame': WindowsWindowFramePreview,
  'laptop-mockup': LaptopMockupPreview,
  'phone-mockup': PhoneMockupPreview,
  'add-text-to-image': AddTextToImagePreview,
  'add-caption': AddCaptionPreview,
  'code-to-image': CodeToImagePreview,
  'batch-images': BatchImagesPreview,
  'batch-resize': BatchResizePreview,
  'batch-crop': BatchCropPreview,
  'image-transform': ImageTransformPreview,
  'contact-sheet': ContactSheetPreview,
  'remove-background': RemoveBackgroundPreview,
  'green-screen-remover': GreenScreenRemoverPreview,
  'signature-extractor': SignatureExtractorPreview,
  'pdf-images': PdfImagesPreview,
  'favicon-generator': FaviconGeneratorPreview,
  'text-favicon': TextFaviconPreview,
  'app-icon-generator': AppIconGeneratorPreview,
  'placeholder-image': PlaceholderImagePreview,
  'noise-texture-generator': NoiseTextureGeneratorPreview,
  'sprite-sheet-generator': SpriteSheetGeneratorPreview,
  'svg-tools': SvgToolsPreview,
  'svg-inspector': SvgInspectorPreview,
  'svg-optimizer': SvgOptimizerPreview,
  'svg-to-png': SvgToPngPreview,
  'font-inspector': FontInspectorPreview,
  'font-pairing': FontPairingPreview,
  'pdf-restrict': PdfRestrictPreview,
  'docx-to-pdf': DocxToPdfPreview,
  'har-sanitizer': HarSanitizerPreview,
  'website-dark-mode': WebsiteDarkModePreview,
  'compress-pdf-to-50kb': CompressPdfTo50kbPreview,
  'compress-pdf-to-100kb': CompressPdfTo100kbPreview,
  'compress-pdf-to-200kb': CompressPdfTo200kbPreview,
  'compress-pdf-to-500kb': CompressPdfTo500kbPreview,
  'unlock-pdf': UnlockPdfPreview,
  'jpg-to-pdf-under-100kb': JpgToPdfUnder100kbPreview,
  'signature-resizer': SignatureResizerPreview,
  'bulk-qr-generator': BulkQrGeneratorPreview,
  'har-viewer': HarViewerPreview,
  'gamepad-tester': GamepadTesterPreview,
  'stick-drift-test': StickDriftTestPreview,
  'refresh-rate-test': RefreshRateTestPreview,
  'reaction-time-test': ReactionTimeTestPreview,
  'cps-test': CpsTestPreview,
  'dead-pixel-test': DeadPixelTestPreview,
  'speaker-test': SpeakerTestPreview,
  'bionic-reading': BionicReadingPreview,
  'speed-reader': SpeedReaderPreview,
  'typing-test': TypingTestPreview,
  'bcrypt-generator': BcryptGeneratorPreview,
  'javascript-minifier': JavascriptMinifierPreview,
  'javascript-formatter': JavascriptFormatterPreview,
  'sorting-visualizer': SortingVisualizerPreview,
  'cubic-bezier': CubicBezierPreview,
  'clip-path-generator': ClipPathGeneratorPreview,
  'css-triangle': CssTrianglePreview,
  'css-loader-generator': CssLoaderGeneratorPreview,
  'css-switch-generator': CssSwitchGeneratorPreview,
  'css-checkbox-generator': CssCheckboxGeneratorPreview,
  'glitch-text-generator': GlitchTextGeneratorPreview,
  'color-shades': ColorShadesPreview,
  'color-mixer': ColorMixerPreview,
  'image-dithering': ImageDitheringPreview,
  'pixel-sorting': PixelSortingPreview,
  'fisheye-filter': FisheyeFilterPreview,
  'photo-date-stamp': PhotoDateStampPreview,
  'average-color': AverageColorPreview,
  'ringtone-maker': RingtoneMakerPreview,
  'mp3-to-m4r': Mp3ToM4rPreview,
  'audio-to-video': AudioToVideoPreview,
  'movie-barcode': MovieBarcodePreview,
  'video-to-ascii': VideoToAsciiPreview,
  'spotify-wrapped': SpotifyWrappedPreview,
  'netflix-wrapped': NetflixWrappedPreview,
  'youtube-wrapped': YoutubeWrappedPreview,
  'instagram-unfollowers': InstagramUnfollowersPreview,
  'live-photo-to-video': LivePhotoToVideoPreview,
  'live-photo-to-gif': LivePhotoToGifPreview,
  'motion-photo-to-video': MotionPhotoToVideoPreview,
  'thumb-impression-resizer': ThumbImpressionResizerPreview,
  'maps-timeline-viewer': MapsTimelineViewerPreview,
};
