# graphql-upload changelog

## Next

### Patch

- Fixed the function `processRequest` not consuming the request when the multipart parser can’t be created (e.g. the request `Content-Type` header is missing the multipart boundary), which caused the middleware created by the functions `graphqlUploadExpress` and `graphqlUploadKoa` to never respond.

## 18.0.3

### Patch

- Updated the dependency [@types/busboy](https://npm.im/@types/busboy).
- Corrected the type `FileUpload` property `filename` from `string` to `string | undefined` to reflect existing runtime behavior when the client uploads without a filename using the MIME type `application/octet-stream` in a [GraphQL multipart request](https://github.com/jaydenseric/graphql-multipart-request-spec) file field; an unusual scenario that’s now supported by tests.

  This is in response to [a similar correction](https://github.com/DefinitelyTyped/DefinitelyTyped/pull/75653) published upstream in the dependency [@types/busboy](https://npm.im/@types/busboy) in the recent SemVer patch release v1.5.5.

  This change is likely to introduce useful TypeScript errors in projects that, due to the previously incorrect types, unsafely assumed all file uploads have a filename. While a SemVer patch release breaking builds is undesirable, it’s the least bad option out of the considered alternatives.

- Refactored tests in nested suites with more focused test names.

## 18.0.2

### Patch

- Fixed security vulnerabilities in the function `processRequest` (used by the middleware created by the functions `graphqlUploadExpress` and `graphqlUploadKoa`) when processing [GraphQL multipart requests](https://github.com/jaydenseric/graphql-multipart-request-spec):
  - Requests with upload map operations object paths containing `__proto__` keys or traversing other uploads now result in a HTTP 400 response with a relevant error message, preventing prototype manipulation and upload state corruption that could cause an uncaught exception that terminates the Node.js process. See [GHSA-5vm7-vc2x-p3w2](https://github.com/jaydenseric/graphql-upload/security/advisories/GHSA-5vm7-vc2x-p3w2).
  - Duplicate file multipart form fields for the same upload map entry are now ignored after the first, preventing temporary file and file descriptor leaks. See [GHSA-qwwm-252j-9whw](https://github.com/jaydenseric/graphql-upload/security/advisories/GHSA-qwwm-252j-9whw).

## 18.0.1

### Patch

- The Express middleware created by the function `graphqlUploadExpress` now passes errors thrown by deferred calls to the Express response method `send` to Express error handling middleware, preventing unhandled promise rejections. Fixes [#397](https://github.com/jaydenseric/graphql-upload/issues/397) via [#398](https://github.com/jaydenseric/graphql-upload/pull/398).
- Corrected some tests.
- Set a Node.js test runner enforced test timeout of 10 seconds.

## 18.0.0

### Major

- Updated Node.js support to `^22.13.0 || ^24.0.0 || >=26.0.0`.
- Updated the optional peer dependency [`@types/express`](https://npm.im/@types/express) to `^5.0.0`.
- Updated the optional peer dependency [`@types/koa`](https://npm.im/@types/koa) to `^3.0.0`.
- Updated the peer dependency [`graphql`](https://npm.im/graphql) to `^17.0.0`.
- Migrated the scalar `GraphQLUpload` to the [`graphql`](https://npm.im/graphql) v17 scalar method names:
  - `parseValue` → `coerceInputValue`.
  - `parseLiteral` → `coerceInputLiteral`.
  - `serialize` → `coerceOutputValue`.
- Changed imports from [`graphql`](https://npm.im/graphql) to deep imports, for slightly more [optimal JavaScript module design](https://jaydenseric.com/blog/optimal-javascript-module-design). This can be further improved once [graphql/graphql-js#4442](https://github.com/graphql/graphql-js/issues/4442) is implemented.
- The type `FileUpload` is no longer re-exported from `graphql-upload/GraphQLUpload.mjs`. To migrate TypeScript type imports:

  ```diff
  - import type { FileUpload } from "graphql-upload/GraphQLUpload.mjs";
  + import type { FileUpload } from "graphql-upload/processRequest.mjs";
  ```

### Patch

- Removed the package field `devEngines` as the development and runtime supported Node.js versions are the same again.
- Updated package scripts.
- Updated GitHub Actions CI config:
  - Improved the triggers.
  - Renamed the job `tests` to `test`.
  - Run tests with the lower and upper bounds of each supported major Node.js version.
  - Removed conditionality for Node.js < v22 support.
- Removed no longer necessary polyfills for global `File`, `Promise.withResolvers`, and `Request.prototype.bytes` in tests.
- Removed no longer necessary Node.js version conditionality in tests.
- Refactored tests from `describe` and `it` to `suite` and `test`.
- Implemented a new test helper function `serverClose` to ensure tests await the proper closing of servers and all connections, speeding up test runs (particularly in older Node.js versions).
- Added an end-to-end test.
- Added a `.gitattributes` file to enforce LF line endings.
- Sorted config in `.editorconfig`.
- Edited the changelog for consistency.

## 17.1.0

### Minor

- Updated the peer dependency [`graphql`](https://npm.im/graphql) to `^16.3.0 || ^17.0.0`, fixing [#394](https://github.com/jaydenseric/graphql-upload/issues/394).
- Updated the optional peer dependency [`@types/koa`](https://npm.im/@types/koa) to `^2.11.4 || ^3.0.0`. Koa v3 is now supported.

### Patch

- Added the package field `devEngines`; the supported Node.js versions for developing this package are now `^22.13.0 || ^24.0.0 || >=26.0.0`.
- Changed the optional peer dependency [`@types/express`](https://npm.im/@types/express) from `4.0.29 - 5` to the equivalent `^4.0.29 || ^5.0.0`.
- Updated dev dependencies.
- Updated GitHub Actions CI config:
  - Run tests with Node.js v18, v20, v22, v24, v26.
  - Test Node.js versions prior to v22 with GraphQL v16 and polyfills.
  - Updated `actions/checkout` to v7.
  - Updated `actions/setup-node` to v7.
- Migrated config for TypeScript v7 and fixed new TypeScript errors in tests.
- Avoid using the TypeScript type `any` in tests.
- Updated VS Code workspace settings.
- Renamed the test helper directory from `test` to `test-helpers` and removed the custom glob from the package script `tests`.
- Use the Node.js test runner to enforce code coverage:
  - Removed the dev dependency [`coverage-node`](https://npm.im/coverage-node).
  - Updated the package script `test`.
- Improved the function `graphqlUploadExpress`:
  - Fixed the middleware hanging if a multipart request disconnects before finishing, and added related tests.
    > [!IMPORTANT]
    >
    > This is a critical bugfix. After updating, test that aborted [GraphQL multipart requests](https://github.com/jaydenseric/graphql-multipart-request-spec) are handled appropriately in your Express app. See how the Express middleware in [this repo](https://github.com/jaydenseric/graphql-upload) is tested.
  - Fixed monkey patching of the Express response method `send`; it now correctly returns the Express response instead of void.
  - More detailed JSDoc description.
- Improved the function `graphqlUploadKoa`:
  - Fixed the middleware hanging if a multipart request disconnects before finishing, and added related tests.
    > [!IMPORTANT]
    >
    > This is a critical bugfix. After updating, test that aborted [GraphQL multipart requests](https://github.com/jaydenseric/graphql-multipart-request-spec) are handled appropriately in your Koa app. See how the Koa middleware in [this repo](https://github.com/jaydenseric/graphql-upload) is tested.
  - More detailed JSDoc description.
- Added an internal helper function `requestFinished` for waiting for a request to finish (either because it disconnects early, or it finishes uploading), with tests, replacing separate (and in some places buggy) code in middleware and tests.
- Improved the test helper function `abortingMultipartRequest`:
  - Removed the dev dependency [`form-data-encoder`](https://npm.im/form-data-encoder).
  - It now works with more than just text files.
  - Changed the parameter `abortMarker` type from `string` text to a `Uint8Array` byte sequence.
  - Use a new test helper function `isAbortError`, with tests.
  - Added tests.
- Removed the test helper class `CountReadableStream` and refactored the function `ignoreStream` tests.
- Test that `GraphQLUpload` is a GraphQL scalar.
- Improved tests:
  - Polyfills to support old Node.js versions are now loaded using the Node.js CLI option `--import`, instead of side effect imports in test modules.
  - Use `getDefaultHighWaterMark` from `node:stream` to avoid hardcoded assumptions about chunk sizes.
  - Replaced `strictEqual` assertions of `true` with `ok`.
  - Replaced `@ts-ignore` comments with better code or `@ts-expect-error` comments.
  - Improved comments.
- Updated various documentation links.
- Fixed various JSDoc description typos.
- Fixed changelog entry typos for v4.0.0-alpha.2, v6.0.0-alpha.1, v12.0.0, and v17.0.0.

## 17.0.0

### Major

- Updated Node.js support to `^18.18.0 || ^20.9.0 || >=22.0.0`.
- Updated dev dependencies, some of which require newer Node.js versions than previously supported.
- Use the TypeScript v5.5+ JSDoc tag `@import` to import types in modules.
- Removed JSDoc tag `@typedef` that were unintentionally re-exporting types; to migrate import TypeScript types from the correct module:

  ```diff
  - import type { GraphQLUpload } from "graphql-upload/Upload.mjs";
  + import type GraphQLUpload from "graphql-upload/GraphQLUpload.mjs";
  ```

  ```diff
  - import type { processRequest } from "graphql-upload/Upload.mjs";
  + import type processRequest from "graphql-upload/processRequest.mjs";
  ```

  ```diff
  - import type { GraphQLUpload } from "graphql-upload/processRequest.mjs";
  + import type GraphQLUpload from "graphql-upload/GraphQLUpload.mjs";
  ```

- Refactored tests to use the standard `AbortController`, `fetch`, `File`, and `FormData` APIs available in modern Node.js and removed the dev dependencies [`node-abort-controller`](https://npm.im/node-abort-controller) and [`node-fetch`](https://npm.im/node-fetch).
- Replaced the test utility function `streamToString` with the function `text` from `node:stream/consumers` that’s available in modern Node.js.
- Use the Node.js test runner API and remove the dev dependency [`test-director`](https://npm.im/test-director).

### Minor

- Support Express v5 by updating the optional peer dependency [`@types/express`](https://npm.im/@types/express) to `4.0.29 - 5` and the dev dependency [`express`](https://npm.im/express) to v5, via [#389](https://github.com/jaydenseric/graphql-upload/pull/389).

### Patch

- Tweaked the package description.
- Updated the package field `repository` to conform to new npm requirements.
- Updated the package scripts:
  - Reordered the scripts.
  - Replaced `npm run` with `node --run`.
- Updated GitHub Actions CI config:
  - No longer run the workflow on pull request.
  - Enable manual workflow dispatching.
  - Run checks in separate jobs.
  - Removed custom step names.
  - Replaced `npm run` with `node --run`.
  - Updated the tested Node.js versions to v18, v20, v22.
  - Updated `actions/checkout` to v4.
  - Updated `actions/setup-node` to v4.
- Migrated to the ESLint v9 CLI and “flat” config.
- Integrated a new dev dependency [`eslint-plugin-jsdoc`](https://npm.im/eslint-plugin-jsdoc) and revised types.
- Removed the Node.js CLI option `--unhandled-rejections=throw` in the package script `tests` as it’s now the default for all supported Node.js versions.
- Avoid hardcoding a default value in the type `FileUploadCreateReadStreamOptions` property `highWaterMark` description and use the function `getDefaultHighWaterMark` from `node:stream` in tests.
- Replaced the test helper class `Deferred` with polyfilled `Promise.withResolvers`.
- Removed an unnecessary `await` in tests.
- Omit unused catch bindings in the function `processRequest`.
- Corrected the JSDoc type `FileUploadCreateReadStreamOptions` in the module `processRequest.mjs`.
- Avoid using `return` in the middleware.
- Added a new dev dependency [`async-listen`](https://npm.im/async-listen) to replace the test utility function `listen`.
- Enabled the TypeScript compiler options `noUnusedLocals` and `noUnusedParameters` and used the prefix `_` for purposefully unused function parameters in tests.
- Updated the GitHub Markdown syntax for alerts in the readme.
- Tweaked wording in the readme and JSDoc descriptions.

## 16.0.2

### Patch

- Updated dev dependencies.
- Use the `node:` URL scheme for Node.js builtin module imports.
- Improved JSDoc in the module `GraphQLUpload.mjs`.
- Revamped the readme:
  - Removed the badges.
  - More detailed installation instructions.
  - Added information about TypeScript config and [optimal JavaScript module design](https://jaydenseric.com/blog/optimal-javascript-module-design).

## 16.0.1

### Patch

- Support non `latin1` characters in file names by setting the [`busboy`](https://npm.im/busboy) option `defParamCharset` to `utf8`, fixing [#328](https://github.com/jaydenseric/graphql-upload/issues/328).
- Removed a redundant `@ts-ignore` comment.

## 16.0.0

### Major

- Updated the dependency [`fs-capacitor`](https://npm.im/fs-capacitor) to v8, fixing [#318](https://github.com/jaydenseric/graphql-upload/issues/318).
- The type `FileUploadCreateReadStreamOptions` from the `processRequest.mjs` module now uses types from [`fs-capacitor`](https://npm.im/fs-capacitor) that are slightly more specific.
- The API is now ESM in `.mjs` files instead of CJS in `.js` files, [accessible via `import` but not `require`](https://nodejs.org/dist/latest/docs/api/esm.html#require). To migrate imports:

  ```diff
  - import GraphQLUpload from "graphql-upload/GraphQLUpload.js";
  + import GraphQLUpload from "graphql-upload/GraphQLUpload.mjs";
  ```

  ```diff
  - import graphqlUploadExpress from "graphql-upload/graphqlUploadExpress.js";
  + import graphqlUploadExpress from "graphql-upload/graphqlUploadExpress.mjs";
  ```

  ```diff
  - import graphqlUploadKoa from "graphql-upload/graphqlUploadKoa.js";
  + import graphqlUploadKoa from "graphql-upload/graphqlUploadKoa.mjs";
  ```

  ```diff
  - import processRequest from "graphql-upload/processRequest.js";
  + import processRequest from "graphql-upload/processRequest.mjs";
  ```

  ```diff
  - import Upload from "graphql-upload/Upload.js";
  + import Upload from "graphql-upload/Upload.mjs";
  ```

### Patch

- Updated dev dependencies.
- Updated examples in JSDoc comments.
- Updated the changelog entry for v14.0.0 to show how to migrate imports.

## 15.0.2

### Patch

- Updated dev dependencies.
- Corrected the TypeScript type for the Koa context `ctx` parameter for the Koa middleware created by the function `graphqlUploadKoa`, from `import("koa").Context` to `import("koa").ParameterizedContext`.

## 15.0.1

### Patch

- Don’t import and link types from the middlware modules `graphqlUploadExpress.js` and `graphqlUploadKoa.js` within the module `processRequest.js`, fixing [#314](https://github.com/jaydenseric/graphql-upload/issues/314).

## 15.0.0

### Major

- Updated the dependency [`busboy`](https://npm.im/busboy) to v1, fixing [#311](https://github.com/jaydenseric/graphql-upload/issues/311).
  - This important update addresses the vulnerability [CVE-2022-24434](https://nvd.nist.gov/vuln/detail/CVE-2022-24434) ([GHSA-wm7h-9275-46v2](https://github.com/advisories/GHSA-wm7h-9275-46v2)).
  - Some error messages have changed.
  - Temporarily until [mscdex/busboy#297](https://github.com/mscdex/busboy/issues/297) is fixed upstream, for the function `processRequest` and the middleware `graphqlUploadExpress` and `graphqlUploadKoa` the option `maxFileSize` is actually 1 byte less than the amount specified.

### Patch

- Updated the [`typescript`](https://npm.im/typescript) dev dependency.
- In the function `processRequest` use the `on` method instead of `once` to listen for `error` events on the [`busboy`](https://npm.im/busboy) parser, as in edge cases the same parser could have multiple `error` events and all must be handled to prevent the Node.js process exiting with an error.
- Simplified error handling within the function `processRequest`.
- Added a test for the function `processRequest` with a maliciously malformed multipart request.

## 14.0.0

### Major

- Updated Node.js support to `^14.17.0 || ^16.0.0 || >= 18.0.0`.
- Updated the peer dependency [`graphql`](https://npm.im/graphql) to `^16.3.0`.
- Updated the dependency [`http-errors`](https://npm.im/http-errors) to v2.
- Public modules are now individually listed in the package `files` and `exports` fields.
- Removed the package main index module; deep imports must be used. To migrate imports:

  ```diff
  - import { GraphQLUpload } from "graphql-upload";
  + import GraphQLUpload from "graphql-upload/GraphQLUpload.js";
  ```

  ```diff
  - import { graphqlUploadExpress } from "graphql-upload";
  + import graphqlUploadExpress from "graphql-upload/graphqlUploadExpress.js";
  ```

  ```diff
  - import { graphqlUploadKoa } from "graphql-upload";
  + import graphqlUploadKoa from "graphql-upload/graphqlUploadKoa.js";
  ```

  ```diff
  - import { processRequest } from "graphql-upload";
  + import processRequest from "graphql-upload/processRequest.js";
  ```

  ```diff
  - import { Upload } from "graphql-upload";
  + import Upload from "graphql-upload/Upload.js";
  ```

- Shortened public module deep import paths, removing the `/public/`. To migrate imports:

  ```diff
  - import GraphQLUpload from "graphql-upload/public/GraphQLUpload.js";
  + import GraphQLUpload from "graphql-upload/GraphQLUpload.js";
  ```

  ```diff
  - import graphqlUploadExpress from "graphql-upload/public/graphqlUploadExpress.js";
  + import graphqlUploadExpress from "graphql-upload/graphqlUploadExpress.js";
  ```

  ```diff
  - import graphqlUploadKoa from "graphql-upload/public/graphqlUploadKoa.js";
  + import graphqlUploadKoa from "graphql-upload/graphqlUploadKoa.js";
  ```

  ```diff
  - import processRequest from "graphql-upload/public/processRequest.js";
  + import processRequest from "graphql-upload/processRequest.js";
  ```

  ```diff
  - import Upload from "graphql-upload/public/Upload.js";
  + import Upload from "graphql-upload/Upload.js";
  ```

- Implemented TypeScript types via JSDoc comments, closing [#282](https://github.com/jaydenseric/graphql-upload/issues/282).
- The scalar `GraphQLUpload` no longer uses deprecated `GraphQLError` constructor parameters.

### Patch

- Updated dev dependencies.
- Simplified dev dependencies and config for ESLint.
- Check TypeScript types via a new package script `types`.
- Removed the [`jsdoc-md`](https://npm.im/jsdoc-md) dev dependency and the related package scripts, replacing the readme “API” section with a manually written “Exports” section.
- Removed the [`hard-rejection`](https://npm.im/hard-rejection) dev dependency. Instead, tests are run with the Node.js CLI flag `--unhandled-rejections=throw` to make Node.js v14 behave like newer versions.
- Removed the [`formdata-node`](https://npm.im/formdata-node) dev dependency. Instead, `File` and `FormData` are imported from [`node-fetch`](https://npm.im/node-fetch).
- Updated GitHub Actions CI config:
  - Run tests with Node.js v14, v16, v18.
  - Updated `actions/checkout` to v3.
  - Updated `actions/setup-node` to v3.
- Reorganized the test file structure.
- Use the `.js` file extension in `require` paths.
- Use the Node.js `Readable` property `readableEncoding` instead of `_readableState.encoding` in tests.
- Use `substring` instead of the deprecated string method `substr` in tests.
- Fixed a typo in a code comment.
- Updated documentation.
- Added a `license.md` MIT License file, closing [#86](https://github.com/jaydenseric/graphql-upload/issues/86).

## 13.0.0

### Major

- Updated Node.js support to `^12.22.0 || ^14.17.0 || >= 16.0.0`.
- Updated dev dependencies, some of which require newer Node.js versions than previously supported.
- Removed `./package` from the package field `exports`; the full `package.json` filename must be used in a `require` path.

### Patch

- Updated the peer dependency [`graphql`](https://npm.im/graphql) to `0.13.1 - 16`.
- Updated dependencies.
- Also run GitHub Actions CI with Node.js v17.
- Simplified package scripts.
- Renamed imports in the test index module.
- Test the function `processRequest` with a [GraphQL multipart request](https://github.com/jaydenseric/graphql-multipart-request-spec) that has no files.
- Test the function `processRequest` with an unparsable multipart request.
- Replaced the [`form-data`](https://npm.im/form-data) dev dependency with [`formdata-node`](https://npm.im/formdata-node), [`formdata-node`](https://npm.im/form-data-encoder), and [`node-abort-controller`](https://npm.im/node-abort-controller) and refactored tests to align with web standards.
- Refactored the function `processRequest` to remove the dependency [`isobject`](https://npm.im/isobject).
- Improved the function `processRequest`, via [#273](https://github.com/jaydenseric/graphql-upload/pull/273):
  - Fixed ending requests from being handled incorrectly as aborting in edge cases, closing [#272](https://github.com/jaydenseric/graphql-upload/pull/272).
  - Fixed read streams created via the resolved `Upload` scalar value `createReadStream` method:
    - Not emitting the `error` event when the multipart request is aborted certain ways while the file is uploading.
    - Emitting incorrect `error` event details for multipart request file field parse errors.
- Configured Prettier option `singleQuote` to the default, `false`.
- Documentation tweaks.

## 12.0.0

### Major

- Updated Node.js support to `^12.20 || >= 14.13`.
- Updated dev dependencies, some of which require newer Node.js versions than previously supported.
- The tests are now ESM in `.mjs` files instead of CJS in `.js` files.
- Replaced the package field `exports` public [subpath folder mapping](https://nodejs.org/api/packages.html#packages_subpath_folder_mappings) (deprecated by Node.js) with a [subpath pattern](https://nodejs.org/api/packages.html#packages_subpath_patterns). Deep `require` paths must now include the `.js` file extension.

### Minor

- Added the package field `sideEffects`.

### Patch

- Updated dependencies.
- Lint fixes for the updated Prettier version.
- Updated GitHub Actions CI config:
  - Updated the tested Node.js versions to v12, v14, v16.
  - Updated `actions/checkout` to v2.
  - Updated `actions/setup-node` to v2.
  - Simplify config with the [`npm install-test`](https://docs.npmjs.com/cli/v7/commands/npm-install-test) command.
  - Don’t specify the `CI` environment variable as it’s set by default.
- Removed `npm-debug.log` from the `.gitignore` file as npm [v4.2.0](https://github.com/npm/npm/releases/tag/v4.2.0)+ doesn’t create it in the current working directory.
- Updated the EditorConfig URL.
- Updated the package field `keywords`.
- More specific package field `main` path.
- Simplified JSDoc related package scripts now that [`jsdoc-md`](https://npm.im/jsdoc-md) v10 automatically generates a Prettier formatted readme.
- Added a package script `test:jsdoc` that checks the readme API docs are up to date with the source JSDoc.
- Refactored private constants from exports of a single module to individual modules.
- Fixed test name and comment typos.
- Updated external URLs in docs.
- Prettier format for a JSDoc code example.
- Updated a `GraphQLUpload` code example to use [`@graphql-tools/schema`](https://npm.im/@graphql-tools/schema) instead of [`graphql-tools`](https://npm.im/graphql-tools).
- Removed from the readme the notice that the package was previously published as [`apollo-upload-server`](https://npm.im/apollo-upload-server).
- Simplified the readme “Setup” and “Support” sections.

## 11.0.0

### Major

- Updated Node.js support to `^10.13.0 || ^12.0.0 || >= 13.7.0`.
- Added a [package field `exports`](https://nodejs.org/api/esm.html#esm_package_entry_points) with [conditional exports](https://nodejs.org/api/esm.html#esm_conditional_exports) to support native ESM in Node.js and keep internal code private, [whilst avoiding the dual package hazard](https://nodejs.org/api/esm.html#esm_approach_1_use_an_es_module_wrapper). Published files have been reorganized, so previously undocumented deep imports will need to be rewritten according to the newly documented paths.
- Updated dev dependencies, some of which require newer Node.js versions than previously supported.

### Patch

- Updated the peer dependency [`graphql`](https://npm.im/graphql) to `0.13.1 - 15`, fixing [#200](https://github.com/jaydenseric/graphql-upload/issues/200) via [#201](https://github.com/jaydenseric/graphql-upload/pull/201).
- Updated Prettier related package scripts.
- Configured Prettier option `semi` to the default, `true`.
- Ensure GitHub Actions run on pull request.
- Also run GitHub Actions with Node.js v14.
- Fixed the function `ignoreStream` tests for Node.js v14 with a new test helper class `CountReadableStream`, fixing [#209](https://github.com/jaydenseric/graphql-upload/issues/209).
- Minor JSDoc wording tweak for consistency.
- Mention [`Promise.allSettled`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/allSettled) in the readme “Tips” section.
- Updated MDN Web Docs links.

## 10.0.0

### Major

- Updated Node.js support from v8.10+ to v10+, as earlier versions have reached end-of-life.
- Updated the dependency [`fs-capacitor`](https://npm.im/fs-capacitor) to v6, which now requires Node.js v10+, via [#179](https://github.com/jaydenseric/graphql-upload/pull/179).
- Updated dev dependencies, some of which now require Node.js v10+.
- Replaced the [`tap`](https://npm.im/tap) dev dependency with [`test-director`](https://npm.im/test-director), [`coverage-node`](https://npm.im/coverage-node), and [`hard-rejection`](https://npm.im/hard-rejection) to improve the dev experience and reduce the dev install size by ~75.7 MB. These new dev dependencies require Node.js v10+.
- Reorganized files. This is only a breaking change for projects using undocumented deep imports.
- Removed now redundant Node.js version compatibility logic in the function `processRequest`.
- The function `processRequest` now places references to instances of the now exported and documented class `Upload` in the GraphQL operation for the scalar `GraphQLUpload` to derive its value, and the scalar `GraphQLUpload` now throws a `GraphQLError` when it parses an invalid value, fixing [#175](https://github.com/jaydenseric/graphql-upload/issues/175) via [#181](https://github.com/jaydenseric/graphql-upload/pull/181).
- The scalar `GraphQLUpload` methods `parseLiteral` and `serialize` now throw `GraphQLError` (instead of `Error`) instances, with tweaked messages.

### Minor

- The function `createReadStream` in resolved file uploads now accepts options to configure the encoding and high water mark, fixing [#177](https://github.com/jaydenseric/graphql-upload/issues/177) via [#179](https://github.com/jaydenseric/graphql-upload/pull/179).

### Patch

- Removed the now redundant [`eslint-plugin-import-order-alphabetical`](https://npm.im/eslint-plugin-import-order-alphabetical) and [`express-async-handler`](https://npm.im/express-async-handler) dev dependencies.
- Stop using [`husky`](https://npm.im/husky) and [`lint-staged`](https://npm.im/lint-staged).
- Use [`isobject`](https://npm.im/isobject) for checking if values are enumerable, non-array objects.
- Tests have been massively reorganized, refactored, and improved.
- Test the scalar `GraphQLUpload`.
- Test the function `ignoreStream`.
- Moved the class `Upload` to its own file.
- Added JSDoc for the class `Upload` instance property `file`.
- Test the class `Upload`.
- Improved the JSDoc type `FileUpload` description.
- Removed now redundant `eslint-disable-next-line` comments.
- Use strict mode for scripts.

## 9.0.0

### Major

- Updated Node.js support from v8.5+ to v8.10+, to match what the dev dependency [`eslint`](https://npm.im/eslint) now supports. This is unlikely to be a breaking change for the published package.
- Removed the scalar `Upload` promise resolved `stream` property that has been deprecated since v7, along with associated tests.
- ESM is no longer published, due to CJS/ESM compatibility issues across recent Node.js versions, via [#169](https://github.com/jaydenseric/graphql-upload/pull/169).
- The file structure and non-index file exports have changed. This should only affect projects using undocumented deep imports.

### Minor

- Updated the dependency [`fs-capacitor`](https://npm.im/fs-capacitor) to v4 to support Node.js v13, making required changes to the source and tests, via [#166](https://github.com/jaydenseric/graphql-upload/pull/166).
- JSDoc comments are now included in the published code.
- Several anonymous functions have been named, for better error stack traces.
- Setup [GitHub Sponsors funding](https://github.com/sponsors/jaydenseric):
  - Added `.github/funding.yml` to display a sponsor button in GitHub.
  - Added the package field `funding` to enable npm CLI funding features.

### Patch

- Updated dev dependencies.
- Removed the `.nycrc.json` file:
  - [`tap`](https://npm.im/tap) now ignores test files by default.
  - The `lib/test-helpers` directory is now ignored using [`tap`](https://npm.im/tap) CLI arguments due to [tapjs/node-tap#612](https://github.com/tapjs/node-tap/issues/612).
- Removed the package tags `esm` and `mjs`; they will be added back once native ESM is properly supported.
- Updated JSDoc code examples to use CJS instead of ESM, as native ESM is not yet properly supported.
- No longer test [`fs-capacitor`](https://npm.im/fs-capacitor) implementation details such as temp file creation and cleanup.
- Commented the reasons for several `istanbul ignore next` comments.

## 8.1.0

### Minor

- `processRequest` now throws an appropriate error when a multipart field value exceeds the configured size limit, fixing [#159](https://github.com/jaydenseric/graphql-upload/issues/159).
- When the file size limit is exceeded, mention how many bytes the limit is in the stream error message.
- Added a new `processRequest` option to the `graphqlUploadExpress` and `graphqlUploadKoa` middleware, for improved testing without mocks or spies which are difficult to achieve with ESM.

### Patch

- Updated dependencies.
- Due to updated dependencies: Lint fixes, removed redundant `eslint-disable-next-line` comments, and regenerated the readme.
- Documented [`koa-graphql`](https://npm.im/koa-graphql) as known to be compatible, via [#156](https://github.com/jaydenseric/graphql-upload/pull/156).
- Fixed a readme typo, via [#161](https://github.com/jaydenseric/graphql-upload/pull/161).
- Use GitHub Actions instead of Travis for CI.
- Removed `package-lock.json` from `.gitignore` and `.prettierignore`, as it’s disabled in `.npmrc` anyway.
- New file structure.
- Explicitly defined main exports (instead of using `export * from`) to prevent accidental public exposure of internal APIs.
- Moved JSDoc typedefs into the index main entry file, alphabetically sorted.
- Nicer Browserslist query syntax.
- Replaced the helper function `isObject` with a smarter and tested `isEnumerableObject`.
- Removed the helper function `isString`.
- Enforced 100% code coverage for tests, and improved `processRequest` internals and tests (including a new test using vanilla Node.js HTTP), fixing [#130](https://github.com/jaydenseric/graphql-upload/issues/130) via [#162](https://github.com/jaydenseric/graphql-upload/pull/162).
- Removed a workaround from the test helper function `startServer`.
- Added a new JSDoc type `ProcessRequestFunction`, and applied it to `processRequest`.
- Renamed the JSDoc type `UploadOptions` to `ProcessRequestOptions`.
- Misc. documentation improvements.

## 8.0.7

### Patch

- Updated dependencies.
- Handle invalid object paths in multipart field `map` entries, fixing [#154](https://github.com/jaydenseric/graphql-upload/issues/154).
- Import `WriteStream` from [`fs-capacitor`](https://npm.im/fs-capacitor) as a named rather than default import.

## 8.0.6

### Patch

- Updated dependencies.
- Allow batched operations again, fixing [#142](https://github.com/jaydenseric/graphql-upload/issues/142).
- Simplify tests by writing JSON as strings instead of using `JSON.stringify`.
- Use async middleware with [`express-async-handler`](https://npm.im/express-async-handler) for Express tests.
- Removed unintended `maxFiles` config in certain tests.
- Added the Open Graph image design to the logo Sketch file.

## 8.0.5

### Patch

- Updated dependencies.
- Handle invalid types in multipart fields and respond with meaningful HTTP 400 errors, via [#139](https://github.com/jaydenseric/graphql-upload/pull/139):
  - Invalid `operations` type.
  - Invalid `map` type.
  - Invalid `map` entry type.
  - Invalid `map` entry array item type.
- Additionally test current Node.js v8 and v10 versions with Travis.
- Reduced the size of the published `package.json` by moving dev tool config to files. This also prevents editor extensions such as Prettier and ESLint from detecting config and attempting to operate when opening package files installed in `node_modules`.
- Removed the dev dependency [`watch`](https://npm.im/watch) and the script `watch`.
- Simplified the package script `prepublishOnly`.
- Change to the TAP reporter `classic` for tests.
- Add [`apollo-server-koa`](https://npm.im/apollo-server-koa) and [`apollo-server-express`](https://npm.im/apollo-server-express) back to the compatible environments list in the readme, now that they use the current version of this package.

## 8.0.4

### Patch

- Updated the dependency [`fs-capacitor`](https://npm.im/fs-capacitor) to v2, fixing [#131](https://github.com/jaydenseric/graphql-upload/issues/131) via [#132](https://github.com/jaydenseric/graphql-upload/pull/132).

## 8.0.3

### Patch

- Updated dependencies. The `busboy` update contains [a bug fix for `.pipe()` on file streams](https://github.com/mscdex/busboy/issues/188).
- Use [jsDelivr](https://jsdelivr.com) for the readme logo instead of [RawGit](https://rawgit.com) as they are shutting down.

## 8.0.2

### Patch

- Updated dev dependencies.
- Fixed hanging when a request with a large payload has an “immediate” error, such as a malformed request, fixing [#123](https://github.com/jaydenseric/graphql-upload/issues/123) via [#124](https://github.com/jaydenseric/graphql-upload/pull/124).
- Moved JSDoc type definitions to the end of files to make it easier to open to the code.

## 8.0.1

### Patch

- Updated dev dependencies.
- Removed the package field `module`. Webpack by default resolves extensionless paths the same way Node.js in `--experimental-modules` mode does; `.mjs` files are preferred. Tools misconfigured or unable to resolve `.mjs` can get confused when `module` points to an `.mjs` ESM file and they attempt to resolve named imports from `.js` CJS files.
- Updated package scripts and config for the new [`husky`](https://npm.im/husky) version.
- Added the package field `browserslist` with the target Node.js version for [`@babel/preset-env`](https://npm.im/@babel/preset-env) and removed related config from `babel.config.js`.
- Tests now log if the environment is CJS or ESM (`--experimental-modules`) and the `NODE_ENV`.
- Fixed broken readme API documentation links.

## 8.0.0

### Major

- New naming that drops “apollo” to reflect the independent and universal nature of the project, fixing [#68](https://github.com/jaydenseric/apollo-upload-server/issues/68):

  - Changed the package name from [`apollo-upload-server`](https://npm.im/apollo-upload-server) to [`graphql-upload`](https://npm.im/graphql-upload).
  - Renamed `apolloUploadKoa` to `graphqlUploadKoa`.
  - Renamed `apolloUploadExpress` to `graphqlUploadExpress`.

  To migrate you project from `apollo-upload-server@7.1.0` to `graphql-upload@8.0.0`:

  1. Run `npm uninstall apollo-upload-server`.
  2. Run `npm install graphql-upload`.
  3. Find and replace:
     - `apolloUploadKoa` → `graphqlUploadKoa`.
     - `apolloUploadExpress` → `graphqlUploadExpress`.

### Patch

- Updated dependencies.
- New project logo.

## 7.1.0

### Minor

- Support [`graphql`](https://npm.im/graphql) v14.

### Patch

- Updated dev dependencies.

## 7.0.0

### Major

- The function `processRequest` now requires a [`http.ServerResponse`](https://nodejs.org/api/http.html#http_class_http_serverresponse) instance as its second argument.
- Replaced the previously exported error classes with [`http-errors`](https://npm.im/http-errors) and snapshot tested error details, via [#105](https://github.com/jaydenseric/apollo-upload-server/pull/105).
- No longer exporting the constant `SPEC_URL`.

### Minor

- Scalar `Upload` promises now resolve with a `createReadStream` method instead of a `stream` property, via [#92](https://github.com/jaydenseric/apollo-upload-server/pull/92).
- Accessing a scalar `Upload` promise resolved `stream` property results in a deprecation warning that recommends using `createReadStream` instead. It will be removed in a future release. Via [#107](https://github.com/jaydenseric/apollo-upload-server/pull/107).
- A scalar `Upload` variable can now be used by multiple resolvers, via [#92](https://github.com/jaydenseric/apollo-upload-server/pull/92).
- Multiple scalar `Upload` variables can now use the same multipart data, via [#92](https://github.com/jaydenseric/apollo-upload-server/pull/92).
- Malformed requests containing invalid JSON for `operations` or `map` multipart fields cause an appropriate error with a `400` status instead of crashing the process, relating to [#81](https://github.com/jaydenseric/apollo-upload-server/pull/81) and [#95](https://github.com/jaydenseric/apollo-upload-server/issues/95).
- Malformed requests missing `operations`, `map` and files, or just `map` and files, cause an appropriate error with a `400` status instead of hanging, fixing [#96](https://github.com/jaydenseric/apollo-upload-server/issues/96).
- Tweaked scalar `GraphQLUpload` description to remove details about how it resolves on the server as they are irrelevant to API users.
- Tweaked scalar `GraphQLUpload` error messages.

### Patch

- Updated dev dependencies.
- Removed the [`npm-run-all`](https://npm.im/npm-run-all) dev dependency and made scripts and tests sync for easier debugging, at the cost of slightly longer build times.
- Explicitly set `processRequest` default options instead of relying on [`busboy`](https://npm.im/busboy) defaults.
- Better organized project file structure.
- Configured Prettier to lint `.yml` files.
- Ensure the readme Travis build status badge only tracks `master` branch.

## 6.0.0-alpha.1

Big thanks to new collaborator [@mike-marcacci](https://github.com/mike-marcacci) for his help solving tricky bugs and edge-cases!

### Major

- Updated Node.js support from v6.10+ to v8.5+ for [native ESM](https://github.com/nodejs/node/blob/master/doc/changelogs/CHANGELOG_V8.md#8.5.0), [object rest/spread properties](https://node.green/#ES2018-features-object-rest-spread-properties), and [async functions](https://node.green/#ES2017-features-async-functions).
- Removed the dependency [`@babel/runtime`](https://npm.im/@babel/runtime) and related config.
- Fixed [#45](https://github.com/jaydenseric/apollo-upload-server/issues/45), [#77](https://github.com/jaydenseric/apollo-upload-server/issues/77) and [#83](https://github.com/jaydenseric/apollo-upload-server/issues/83) via [#81](https://github.com/jaydenseric/apollo-upload-server/pull/81):
  - Add `error` event listeners to file streams to prevent server crashes on aborted requests or parser errors.
  - Use [`fs-capacitor`](https://npm.im/fs-capacitor) to ensure the server doesn’t hang if an upload `await` is out of order, or is never consumed.

### Minor

- Refactored package scripts to use `prepare` to support installation via Git (e.g. `npm install jaydenseric/apollo-upload-server`).

### Patch

- Updated dependencies.
- Use single instead of double typographic quotes in error messages.
- Use `babel.config.js` instead of `.babelrc.js`.
- Enabled `shippedProposals` in [`@babel/preset-env`](https://npm.im/@babel/preset-env) config.
- Improved testing:
  - Use [`tap`](https://npm.im/tap) instead of [`ava`](https://npm.im/ava). Tests no longer transpile on the fly, are faster and AVA no longer dictates the Babel version.
  - Tests run against the actual dist `.mjs` and `.js` files in native ESM (`--experimental-modules`) and CJS environments.
  - Removed `get-port` dev dependency.
  - Added Express tests.
  - Test middleware error response status codes.
  - Test behavior of aborted HTTP requests.
  - Test that the app can respond if an upload is not handled.
  - Test files to upload are created in context, rather than using arbitrary project files, via [#89](https://github.com/jaydenseric/apollo-upload-server/pull/89).
- Improved `package.json` scripts:
  - Leveraged `npm-run-all` more for parallelism and reduced noise.
  - Removed the clean script `rimraf` dev dependency in favour of native `rm -rf`. Leaner and faster; we only support \*nix now for contributing anyway.
  - No longer use `cross-env`; contributors with Windows may setup and use a Bash shell.
  - Renamed the `ESM` environment variable to `BABEL_ESM` to be more specific.
  - Removed linting fix scripts.
  - Linting included in the test script; Travis CI will fail PR's with lint errors.
  - Custom watch script.
- Improved ESLint config:
  - Simplified ESLint config with [`eslint-config-env`](https://npm.im/eslint-config-env).
  - Removed redundant [`eslint-plugin-ava`](https://npm.im/eslint-plugin-ava) dev dependency and config.
  - Undo overriding ESLint ignoring dotfiles by default as there are none now.
- Use `.prettierignore` to leave `package.json` formatting to npm.
- Tweaked package `description` and `keywords`.
- Compact package field `repository`.
- Improved documentation.
- Readme badge changes to deal with [shields.io](https://shields.io) unreliability:
  - Use the official Travis build status badge.
  - Use [Badgen](https://badgen.net) for the npm version badge.
  - Removed the license badge. The license can be found in `package.json` and rarely changes.
  - Removed the Github issues and stars badges. The readme is most viewed on Github anyway.
- Changelog version entries now have “Major”, “Minor” and “Patch” subheadings.

## 5.0.0

### Major

- Updated the peer dependency [`graphql`](https://npm.im/graphql) to `^0.13.1` for native ESM support via `.mjs`. It’s a breaking change despite being a semver patch.

### Patch

- Updated dependencies.
- More robust npm scripts, with the ability to watch builds and tests together.
- Fixed missing dev dependency for fetching in tests.
- Use [`eslint-plugin-ava`](https://github.com/avajs/eslint-plugin-ava).
- HTTPS `package.json` author URL.
- New readme logo URL that doesn’t need to be updated every version.

## 4.0.2

### Patch

- Temporary solution for importing CommonJS in `.mjs`, fixing reopened [#40](https://github.com/jaydenseric/apollo-upload-server/issues/40).

## 4.0.1

### Patch

- Correct imports for vanilla Node.js `--experimental-modules` and `.mjs` support, fixing [#40](https://github.com/jaydenseric/apollo-upload-server/issues/40).

## 4.0.0

### Patch

- Updated dependencies.
- Simplified npm scripts.
- Readme updates:
  - Documented [`Blob`](https://developer.mozilla.org/en-US/docs/Web/API/Blob) types, via [#39](https://github.com/jaydenseric/apollo-upload-server/pull/39).
  - Explained how to use `processRequest` for custom middleware.
  - Improved usage instructions.
  - Display oldest supported Node.js version.
  - Misc. tweaks including a simpler heading structure.

## 4.0.0-alpha.3

### Minor

- Updated peer dependencies to support `graphql@0.12`, via [#36](https://github.com/jaydenseric/apollo-upload-server/pull/36).

### Patch

- Updated dependencies.

## 4.0.0-alpha.2

### Minor

- Transpile and polyfill for Node.js v6.10+ (down from v7.6+) to [support AWS Lambda](https://docs.aws.amazon.com/lambda/latest/dg/current-supported-versions.html), fixing [#33](https://github.com/jaydenseric/apollo-upload-server/issues/33).
- Modular project structure that works better for native ESM.
- Added tests.
- Set up Travis to test using the latest stable Node.js version and the oldest supported in `package.json` `engines` (v6.10).
- Added a Travis readme badge.
- Improved error handling, fixing [#26](https://github.com/jaydenseric/apollo-upload-server/issues/26):
  - Custom errors are thrown or emitted with meaningful messages that are exported so consumers can use `instanceof` with them.
  - Where it makes sense, errors cause relevant HTTP status codes to be set in middleware.
  - [Misordered multipart fields](https://github.com/jaydenseric/graphql-multipart-request-spec) cause `processRequest` to throw `MapBeforeOperationsUploadError` and `FilesBeforeMapUploadError` errors in middleware.
  - The `map` field provided by the client is used to naively check the `maxFiles` option is not exceeded for a speedy `MaxFilesUploadError` error in middleware. The real number of files parsed is checked too, in case the request is malformed.
  - If files are missing from the request the `scalar Upload` promises reject with a `FileMissingUploadError` error.
  - Already if a file exceeds the `maxFileSize` option the file is truncated, the stream emits a `limit` event and `stream.truncated === true`. Now an `error` event is also emitted with a `MaxFileSizeUploadError`.
  - Aborting requests from the client causes `scalar Upload` promises to reject with a `UploadPromiseDisconnectUploadError` error for file upload streams that have not yet been parsed. For streams being parsed an `error` event is emitted with an `FileStreamDisconnectUploadError` error and `stream.truncated === true`. It is up to consumers to cleanup aborted streams in their resolvers.

### Patch

- Updated dependencies.
- Smarter Babel config with `.babelrc.js`.
- Refactor to use fewer Busboy event listeners.

## 4.0.0-alpha.1

### Major

- New API to support the [GraphQL multipart request spec v2.0.0-alpha.2](https://github.com/jaydenseric/graphql-multipart-request-spec/releases/tag/v2.0.0-alpha.2). Files no longer upload to the filesystem; [readable streams](https://nodejs.org/api/stream.html#stream_readable_streams) are used in resolvers instead. Fixes [#13](https://github.com/jaydenseric/apollo-upload-server/issues/13) via [#22](https://github.com/jaydenseric/apollo-upload-server/pull/22).
- Export a new scalar `Upload` type to use in place of the old `Upload` input type. It represents a file upload promise that resolves an object containing `stream`, `filename`, `mimetype` and `encoding`.
- Deprecated the middleware option `uploadDir`.
- `graphql` is now a peer dependency.

### Minor

- Added new middleware options `maxFieldSize`, `maxFileSize`, and `maxFiles`.

### Patch

- Middleware are now arrow functions.

## 3.0.0

### Major

- Updated Node.js support from v6.4+ to v7.6+.
- Express middleware now passes on errors instead of blocking, via [#20](https://github.com/jaydenseric/apollo-upload-server/pull/20).

### Patch

- Using Babel directly, dropping Rollup.
- New directory structure for compiled files.
- Module files now have the extension `.mjs`.
- No longer publish the directory `src`.
- No more sourcemaps.
- Use an arrow function for the Koa middleware, to match the Express middleware.
- Compiled code is now prettier.
- Prettier markdown files.
- Updated package keywords.
- Updated an Apollo documentation link in the changelog.
- Readme improvements:
  - Added links to badges.
  - Removed the inspiration links; they are less relevant to the evolved codebase.
  - Fixed an Apollo link.
  - Replaced example resolver code with a link to the [Apollo upload examples](https://github.com/jaydenseric/apollo-upload-examples).

## 2.0.4

### Patch

- Updated dependencies.
- Readme tweaks including a new license badge.

## 2.0.3

### Patch

- Updated dependencies.
- Removed `package-lock.json`. Lockfiles are [not recommended](https://github.com/sindresorhus/ama/issues/479#issuecomment-310661514) for packages.
- Moved Babel config out of `package.json` to prevent issues when consumers run Babel over `node_modules`.
- Readme tweaks and fixes:
  - Renamed the `File` input type `Upload` for clarity.
  - Wording and formatting improvements.
  - Covered React Native.
  - Documented custom middleware.

## 2.0.2

### Patch

- Updated dependencies.
- Added a changelog.
- Dropped Yarn in favor of npm@5. Removed `yarn.lock` and updated install instructions.
- Set targeted Node version as a string for `babel-preset-env`.
- New ESLint config. Dropped [Standard Style](https://standardjs.com) and began using [Prettier](https://github.com/prettier/eslint-plugin-prettier).
- Using [lint-staged](https://github.com/okonet/lint-staged) to ensure contributors don't commit lint errors.
- Removed the package script `build:watch`. Use `npm run build -- --watch` directly.

## 2.0.1

### Patch

- Updated dependencies.
- Support regular requests from clients other than [`apollo-upload-client`](https://npm.im/apollo-upload-client) again, fixing [#4](https://github.com/jaydenseric/apollo-upload-server/issues/4).
- Removed incorrect commas from example GraphQL input type.

## 2.0.0

### Major

- Support [`apollo-upload-client`](https://npm.im/apollo-upload-client) v3 and [query batching](https://apollographql.com/docs/apollo-server/requests#batching).

### Patch

- Clearer package description.
- Use [Standard Style](https://standardjs.com) instead of ESLint directly.

## 1.1.0

### Minor

- Exporting a new helper function for processing requests. It can be used to create custom middleware, or middleware for unsupported routers.
- Exporting new Koa middleware.
- Upload directory is ensured on every request now. While slightly less efficient, it prevents major errors when if it is deleted while the server is running.

### Patch

- Updated dependencies.
- Documented npm install as well as Yarn.
- Typo fix in the readme.

## 1.0.2

### Patch

- Fixed broken Github deep links in the readme.
- Readme rewording.
- Simplified `package.json` description.

## 1.0.1

### Patch

- Added missing metadata to `package.json`.
- Added a link to [apollographql/graphql-server](https://github.com/apollographql/graphql-server) in the readme.

## 1.0.0

Initial release.
