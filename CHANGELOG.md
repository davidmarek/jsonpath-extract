# Change Log
All notable changes to the **JSONPath Extraction** extension will be documented in this file.

## [Unreleased]
### Changed
- Upgrade `@davidmarek/jsonpath` to 2.0.0. Queries can no longer select the keys `__proto__`, `constructor` and `prototype`, they are reported as invalid.

## [1.2.4] - 2026-12-30
### Security
- Fix arbitrary code execution through crafted filter and script expressions, e.g. in a saved query from workspace settings. Expressions can now only access the current element (`@`), use operators and call common string and array methods. Script expressions have to calculate a number.
- Upgrade all dependencies with known vulnerabilities

## [1.2.2]
### Added
- Use webpack to bundle the extension

## [1.2.1]
### Fixed
- Fix filenames for linux and other case sensitive OS

## [1.2.0]
### Added
- Upgraded dependencies

## [1.1.0]
### Added
- Upgraded dependencies

## [1.0.0]
### Added
- Support for getting all keys from object by using ".*~"

## [0.4.0] - 2019-02-13
### Changed
- Lowered supported engine version to 1.21.0

## [0.3.0] - 2018-06-03
### Added
- New command **JPE: Run saved jsonpath query**, that runs jsonpath query predefined in configuration.
- Configuration `jsonPathExtract.savedQueries` to define often used queries.
- Explanation for **JPE: Run saved jsonpath query** to README.
- New gif to README explaining all three commands.

## [0.2.2] - 2018-06-02
### Added
- New logo

### Changed
- Merged and modified error message for no active editor and invalid json

## [0.2.1] - 2018-06-02
### Fixed
- Moved forgotten items from Unreleased to 0.2.0 in changelog

## [0.2.0] - 2018-06-02
### Added
- Integration tests
- Travis CI integration

### Changed 
- Commands renamed to `jsonPathExtract.queryToPlainText` and `jsonPathExtract.queryToJson`

### Fixed
- Proper error handling for files that can be parsed as json, but can't be used for jsonpath (e.g. string or number)

## [0.1.0] - 2018-05-28
### Added
- Initial release, supports extracting data either to a text file or a json array.
