# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [0.0.59](https://github.com/mbc-net/mbc-cqrs-serverless-web/compare/v0.0.58...v0.0.59) (2026-12-21)

**Note:** Version bump only for package @mbc-cqrs-serverless/survey-web

## [0.0.58](https://github.com/mbc-net/mbc-cqrs-serverless-web/compare/v0.0.57...v0.0.58) (2026-12-18)

**Note:** Version bump only for package @mbc-cqrs-serverless/survey-web

## [0.0.57](https://github.com/mbc-net/mbc-cqrs-serverless-web/compare/v0.0.56...v0.0.57) (2026-12-17)

**Note:** Version bump only for package @mbc-cqrs-serverless/survey-web

## [0.0.56](https://github.com/mbc-net/mbc-cqrs-serverless-web/compare/v0.0.55...v0.0.56) (2026-12-15)

### Bug Fixes

- **survey:** allow auto scroll on first question of next sesssion ([d3a019e](https://github.com/mbc-net/mbc-cqrs-serverless-web/commit/d3a019e948d523f391acbd8f38331ceda6c034cd))

## [0.0.55](https://github.com/mbc-net/mbc-cqrs-serverless-web/compare/v0.0.54...v0.0.55) (2026-12-14)

### Features

- **survey:** add option enableChangeLockedRequired, defaultLockedRequired ([058b2c1](https://github.com/mbc-net/mbc-cqrs-serverless-web/commit/058b2c1e8526099604f3abaa9f266503112a217f))

## [0.0.54](https://github.com/mbc-net/mbc-cqrs-serverless-web/compare/v0.0.53...v0.0.54) (2026-12-11)

### Bug Fixes

- **survey:** prevent enter side effect (submit, spam add) on question/answer, scroll to unansweared question ([7d7447b](https://github.com/mbc-net/mbc-cqrs-serverless-web/commit/7d7447bd922733bf05651734d77fa6016c346479))

## [0.0.53](https://github.com/mbc-net/mbc-cqrs-serverless-web/compare/v0.0.52...v0.0.53) (2026-12-10)

### Features

- **survey:** change multi line on template question ([0fd2833](https://github.com/mbc-net/mbc-cqrs-serverless-web/commit/0fd28334d41d625128a9faf8a355eecca576bf50))
- **survey:** change text-input to text-area, prevent Enter from submitting the form ([e4bdfd0](https://github.com/mbc-net/mbc-cqrs-serverless-web/commit/e4bdfd011a49282e915610f451d5b550da43d830))

## [0.0.52](https://github.com/mbc-net/mbc-cqrs-serverless-web/compare/v0.0.51...v0.0.52) (2026-12-04)

### Features

- **survey:** enhance rich text editor integration and update option notes rendering ([bb8f299](https://github.com/mbc-net/mbc-cqrs-serverless-web/commit/bb8f29900e3a2972ec76966531a0ba7afb64a4eb))
- **survey:** implement rich text editor and content components, add descriptionBottom support ([0935ab3](https://github.com/mbc-net/mbc-cqrs-serverless-web/commit/0935ab3ab358e719c8c52a52199817ad5b250bd0))

## [0.0.51](https://github.com/mbc-net/mbc-cqrs-serverless-web/compare/v0.0.50...v0.0.51) (2026-12-02)

### Features

- **survey:** add supplementary notes to options and implement related tests ([9080264](https://github.com/mbc-net/mbc-cqrs-serverless-web/commit/9080264b6e1b8486a15fc8af335c080490030842))

## [0.0.50](https://github.com/mbc-net/mbc-cqrs-serverless-web/compare/v0.0.49...v0.0.50) (2026-10-06)

### Bug Fixes

- **survey:** expose setTenantCodeResolver as the ./tenant subpath ([921fade](https://github.com/mbc-net/mbc-cqrs-serverless-web/commit/921fadedc719e56cd3840067bddb1a82b0565af5))

### Features

- **survey:** let the host app resolve the tenant code per request ([16071d4](https://github.com/mbc-net/mbc-cqrs-serverless-web/commit/16071d42dd642e82de86c41134797d8f60800a1c))

## [0.0.49](https://github.com/mbc-net/mbc-cqrs-serverless-web/compare/v0.0.48...v0.0.49) (2026-10-05)

### Features

- **survey:** allow choice option values distinct from labels ([510910b](https://github.com/mbc-net/mbc-cqrs-serverless-web/commit/510910b44b73e462ad632fb5d9260217d22ca9d6))

## [0.0.48](https://github.com/mbc-net/mbc-cqrs-serverless-web/compare/v0.0.47...v0.0.48) (2026-09-28)

### Bug Fixes

- **survey:** dedupe React imports in built chunks for Turbopack ([2db1165](https://github.com/mbc-net/mbc-cqrs-serverless-web/commit/2db11656eea1f4cdf37c59a0ff15782c0c8438de))

## [0.0.47](https://github.com/mbc-net/mbc-cqrs-serverless-web/compare/v0.0.46...v0.0.47) (2026-09-28)

### Bug Fixes

- **survey:** resolve tsc errors in section creator and form components ([45c8624](https://github.com/mbc-net/mbc-cqrs-serverless-web/commit/45c86241491e87e9ef1f01058039fbf9265695b7))

### Features

- **survey:** allow adding a section after a locked section ([69c0f94](https://github.com/mbc-net/mbc-cqrs-serverless-web/commit/69c0f94c922da1b278fa8be08a95d19ad3984796))
- **survey:** support locked sections in the survey creator ([932f4b5](https://github.com/mbc-net/mbc-cqrs-serverless-web/commit/932f4b57f67ad8b7aac33c4e148f4c5ed58a652c))

## [0.0.46](https://github.com/mbc-net/mbc-cqrs-serverless-web/compare/v0.0.45...v0.0.46) (2026-09-22)

### Bug Fixes

- **survey:** declare all imported dependencies and guard with a test ([ba98d3e](https://github.com/mbc-net/mbc-cqrs-serverless-web/commit/ba98d3ec8a3b35f046a5c2dd6c28aac72243641c))
- **survey:** use stable generated ids for questions and sections ([d8ff131](https://github.com/mbc-net/mbc-cqrs-serverless-web/commit/d8ff131ff572d5e07bc2b4d6315193fdecde8213))

### Features

- **survey:** enhance SurveyForm to support editing existing answers ([5e147f5](https://github.com/mbc-net/mbc-cqrs-serverless-web/commit/5e147f55cef8e3da990a643d8a17d6064f7c6183))
- **survey:** pass answer metadata as a second onSubmit argument ([47d2418](https://github.com/mbc-net/mbc-cqrs-serverless-web/commit/47d2418e7091cc1f6198f74834d343d244238cc6))
- **survey:** reject surveys with duplicate item ids ([4d4794d](https://github.com/mbc-net/mbc-cqrs-serverless-web/commit/4d4794d6a60bcbb94c4dd4bee1a85555caed00dd))
- **survey:** support locked questions in the survey creator ([f079008](https://github.com/mbc-net/mbc-cqrs-serverless-web/commit/f0790085e47ec636caab92ff12842837c9fb5dc7))

## [0.0.45](https://github.com/mbc-net/mbc-cqrs-serverless-web/compare/v0.0.44...v0.0.45) (2026-09-14)

**Note:** Version bump only for package @mbc-cqrs-serverless/survey-web

## [0.0.44](https://github.com/mbc-net/mbc-cqrs-serverless-web/compare/v0.0.43...v0.0.44) (2026-06-10)

**Note:** Version bump only for package @mbc-cqrs-serverless/survey-web

## [0.0.43](https://github.com/mbc-net/mbc-cqrs-serverless-web/compare/v0.0.42...v0.0.43) (2026-02-25)

**Note:** Version bump only for package @mbc-cqrs-serverless/survey-web

## [0.0.42](https://github.com/mbc-net/mbc-cqrs-serverless-web/compare/v0.0.41...v0.0.42) (2026-02-11)

### Bug Fixes

- **master:** stabilize useSubscribeBulkCommandStatus ([17ee546](https://github.com/mbc-net/mbc-cqrs-serverless-web/commit/17ee546e9bfb922cbb47913bd7bc0063ca150f2f))
- **survey:** externalize React/React DOM to solve context isolation issue ([20e7994](https://github.com/mbc-net/mbc-cqrs-serverless-web/commit/20e7994028d75c37cae4e4bf645351d9758129ba))

## [0.0.41](https://github.com/mbc-net/mbc-cqrs-serverless-web/compare/v0.0.40...v0.0.41) (2026-02-10)

**Note:** Version bump only for package @mbc-cqrs-serverless/survey-web

## [0.0.40](https://github.com/mbc-net/mbc-cqrs-serverless-web/compare/v0.0.39...v0.0.40) (2026-01-27)

**Note:** Version bump only for package @mbc-cqrs-serverless/survey-web

## [0.0.39](https://github.com/mbc-net/mbc-cqrs-serverless-web/compare/v0.0.38...v0.0.39) (2025-12-18)

### Bug Fixes

- japanese text ([6b01d04](https://github.com/mbc-net/mbc-cqrs-serverless-web/commit/6b01d04383796374a13619bcb7663d575f674e8a))

### Features

- logic regex validate ([8d14b3c](https://github.com/mbc-net/mbc-cqrs-serverless-web/commit/8d14b3cf61d408b7fcb8cebc13598dd9a31e3e7d))

## [0.0.38](https://github.com/mbc-net/mbc-cqrs-serverless-web/compare/v0.0.37...v0.0.38) (2025-12-18)

### Features

- if schema change, back will show modal ([66e1085](https://github.com/mbc-net/mbc-cqrs-serverless-web/commit/66e10853bdf01fe606cf1275723cdaf7995a0a76))

## [0.0.37](https://github.com/mbc-net/mbc-cqrs-serverless-web/compare/v0.0.36...v0.0.37) (2025-12-17)

### Features

- implement type-specific field clearing in QuestionCreator ([6524fbd](https://github.com/mbc-net/mbc-cqrs-serverless-web/commit/6524fbdc6a8b5f8ce8385f421469b1d3a48fa2d9))
- japanese text, other option and css ([0f89d1d](https://github.com/mbc-net/mbc-cqrs-serverless-web/commit/0f89d1d40fbcde0604f74e69ef15ee49cd2aeaf0))

## [0.0.36](https://github.com/mbc-net/mbc-cqrs-serverless-web/compare/v0.0.35...v0.0.36) (2025-12-15)

### Bug Fixes

- set default rule for short and long text creator ([fb98ef2](https://github.com/mbc-net/mbc-cqrs-serverless-web/commit/fb98ef2ef46ae789488d9b58470604d97dd313f0))

## [0.0.35](https://github.com/mbc-net/mbc-cqrs-serverless-web/compare/v0.0.34...v0.0.35) (2025-12-14)

### Features

- add number validation rule for short text questions ([60a4f18](https://github.com/mbc-net/mbc-cqrs-serverless-web/commit/60a4f18f5f478c1d24c4d788553cdd692887f78c))

## [0.0.34](https://github.com/mbc-net/mbc-cqrs-serverless-web/compare/v0.0.33...v0.0.34) (2025-12-12)

### Bug Fixes

- value number and do not export survey creator ([7865167](https://github.com/mbc-net/mbc-cqrs-serverless-web/commit/78651671c8fdace44ad4f3a75438396334cd4110))

### Features

- export survey creator ([d00659f](https://github.com/mbc-net/mbc-cqrs-serverless-web/commit/d00659f9c840b53fd5401d75d3cbc8a061b59018))

## [0.0.33](https://github.com/mbc-net/mbc-cqrs-serverless-web/compare/v0.0.32...v0.0.33) (2025-12-08)

### Features

- localize long text validation options and placeholders in Japanese ([12c7067](https://github.com/mbc-net/mbc-cqrs-serverless-web/commit/12c7067bad5a88181a842402510875c9526aabe3))
- localize placeholders in date and linear scale creators to Japanese and adjust date time ([e05bf75](https://github.com/mbc-net/mbc-cqrs-serverless-web/commit/e05bf75890088148520fd73c399267efd2cdf793))
- localize short text validation options and placeholders in Japanese ([9efa706](https://github.com/mbc-net/mbc-cqrs-serverless-web/commit/9efa706989bf8be63413f34250fe7f69a308801c))

## [0.0.32](https://github.com/mbc-net/mbc-cqrs-serverless-web/compare/v0.0.31...v0.0.32) (2025-11-25)

### Features

- synchronize question ID with label and update routing paths to admin section ([53fe65c](https://github.com/mbc-net/mbc-cqrs-serverless-web/commit/53fe65cb015d312d2d7ae80ebc1547d46381116f))

## [0.0.31](https://github.com/mbc-net/mbc-cqrs-serverless-web/compare/v0.0.30...v0.0.31) (2025-11-19)

**Note:** Version bump only for package @mbc-cqrs-serverless/survey-web

## [0.0.30](https://github.com/mbc-net/mbc-cqrs-serverless-web/compare/v0.0.29...v0.0.30) (2025-11-14)

**Note:** Version bump only for package @mbc-cqrs-serverless/survey-web

## [0.0.29](https://github.com/mbc-net/mbc-cqrs-serverless-web/compare/v0.0.28...v0.0.29) (2025-11-12)

**Note:** Version bump only for package @mbc-cqrs-serverless/survey-web

## [0.0.28](https://github.com/mbc-net/mbc-cqrs-serverless-web/compare/v0.0.27...v0.0.28) (2025-11-11)

**Note:** Version bump only for package @mbc-cqrs-serverless/survey-web

## [0.0.27](https://github.com/mbc-net/mbc-cqrs-serverless-web/compare/v0.0.26...v0.0.27) (2025-11-10)

**Note:** Version bump only for package @mbc-cqrs-serverless/survey-web

## [0.0.26](https://github.com/mbc-net/mbc-cqrs-serverless-web/compare/v0.0.25...v0.0.26) (2025-11-10)

### Features

- enhance SurveyForm component with children support and disabled state handling ([753be86](https://github.com/mbc-net/mbc-cqrs-serverless-web/commit/753be86da22bfbce0fc32545c15a2e0b94239111))

## [0.0.25](https://github.com/mbc-net/mbc-cqrs-serverless-web/compare/v0.0.24...v0.0.25) (2025-11-06)

### Features

- update japanese placeholder text in dropdown and long-text components ([a9baaee](https://github.com/mbc-net/mbc-cqrs-serverless-web/commit/a9baaee42d2bb48611c10792f2f7cc59a49f9445))

## [0.0.24](https://github.com/mbc-net/mbc-cqrs-serverless-web/compare/v0.0.23...v0.0.24) (2025-11-06)

### Features

- update options handling in OptionsCreator to synchronize label and value fields ([21e2459](https://github.com/mbc-net/mbc-cqrs-serverless-web/commit/21e2459963cc23ddf8a43f9ec857f223f3e1500c))

## [0.0.23](https://github.com/mbc-net/mbc-cqrs-serverless-web/compare/v0.0.22...v0.0.23) (2025-11-04)

**Note:** Version bump only for package @mbc-cqrs-serverless/survey-web

## [0.0.22](https://github.com/mbc-net/mbc-cqrs-serverless-web/compare/v0.0.21...v0.0.22) (2025-10-31)

**Note:** Version bump only for package @mbc-cqrs-serverless/survey-web

## [0.0.21](https://github.com/mbc-net/mbc-cqrs-serverless-web/compare/v0.0.20...v0.0.21) (2025-10-29)

**Note:** Version bump only for package @mbc-cqrs-serverless/survey-web

## [0.0.20](https://github.com/mbc-net/mbc-cqrs-serverless-web/compare/v0.0.19...v0.0.20) (2025-10-17)

### Features

- update survey components with Japanese translations for labels and placeholders ([72c363b](https://github.com/mbc-net/mbc-cqrs-serverless-web/commit/72c363b034e4f6e69c89d89f7c80cec767cde16c))

## [0.0.19](https://github.com/mbc-net/mbc-cqrs-serverless-web/compare/v0.0.18...v0.0.19) (2025-10-17)

### Features

- add Japanese translations and improve accessibility in survey components ([e096b2b](https://github.com/mbc-net/mbc-cqrs-serverless-web/commit/e096b2b2da8d87d541d5b8ef00b3980108e8162c))

## [0.0.18](https://github.com/mbc-net/mbc-cqrs-serverless-web/compare/v0.0.17...v0.0.18) (2025-10-16)

### Bug Fixes

- include mjs to postprocess ([244a78c](https://github.com/mbc-net/mbc-cqrs-serverless-web/commit/244a78c80161000e83b63ddbc53697b8516ef255))

## [0.0.17](https://github.com/mbc-net/mbc-cqrs-serverless-web/compare/v0.0.15...v0.0.17) (2025-10-16)

### Features

- move ([5b0f8d7](https://github.com/mbc-net/mbc-cqrs-serverless-web/commit/5b0f8d7b582d081e5475bebc1600661602ea4b1c))
- survey library ([4191124](https://github.com/mbc-net/mbc-cqrs-serverless-web/commit/4191124e2934f409e85b1d2344ab5d677e7907d0))
