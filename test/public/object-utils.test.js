const { throws, strictEqual } = require("node:assert");
const { describe, it } = require("node:test");
const { deepSet } = require("../../public/object-utils");

describe("object-utils", () => {
    it("should not allow broken paths", async () => {
        throws(() => deepSet({}, ".", "BADFOOD"), {
            name: "BadRequestError",
            message: 'Invalid object path ".".',
            status: 400,
        });
        throws(() => deepSet({ aaa: {} }, "aaa..bbb", "BADFOOD"), {
            name: "BadRequestError",
            message: 'Invalid object path "aaa..bbb".',
            status: 400,
        });
    });

    it("should not allow missing paths", async () => {
        throws(() => deepSet({ exist: { foo: null } }, "unexist.foo", "BADFOOD"), {
            name: "BadRequestError",
            message: 'The path "unexist.foo" was not found in the GraphQL query.',
            status: 400,
        });

        throws(() => deepSet({ exist: {} }, "exist.unexist.foo", "BADFOOD"), {
            name: "BadRequestError",
            message: 'The path "exist.unexist.foo" was not found in the GraphQL query.',
            status: 400,
        });
    });

    it("should not prototype pollute", async () => {
        for (const p of ["__proto__", "constructor"]) {
            const query = { bla: {} };

            const func1 = () => deepSet(query, `bla.${p}.foo`, "BADFOOD");
            throws(func1, {
                name: "BadRequestError",
                message: `Detected GraphQL query with path "bla.${p}.foo" as a hacker attack.`,
                status: 400,
            });

            const func2 = () => deepSet(query, `${p}.isAdmin`, "BADFOOD");
            throws(func2, {
                name: "BadRequestError",
                message: `Detected GraphQL query with path "${p}.isAdmin" as a hacker attack.`,
                status: 400,
            });

            const func3 = () => deepSet(query, `${p}`, "BADFOOD");
            throws(func3, {
                name: "BadRequestError",
                message: `Detected GraphQL query with path "${p}" as a hacker attack.`,
                status: 400,
            });

            const func4 = () => deepSet(query, `bla.${p}`, "BADFOOD");
            throws(func4, {
                name: "BadRequestError",
                message: `Detected GraphQL query with path "bla.${p}" as a hacker attack.`,
                status: 400,
            });
        }
    });

    it("should not use inherited properties", async () => {
        try {
            for (const path of ["toString.call", "hasOwnProperty.call", "variables.toString.call"]) {
                const query = { variables: { file: null } };

                throws(() => deepSet(query, path, "BADFOOD"), {
                    name: "BadRequestError",
                    message: `The path "${path}" was not found in the GraphQL query.`,
                    status: 400,
                });
            }

            strictEqual(Object.prototype.hasOwnProperty.call(Object.prototype.toString, "call"), false);
            strictEqual(Object.prototype.hasOwnProperty.call(Object.prototype.hasOwnProperty, "call"), false);
            strictEqual(Object.prototype.toString.call([]), "[object Array]");
        } finally {
            // Restore the shared functions, so that mocha can report a failure of this test.
            delete Object.prototype.toString.call;
            delete Object.prototype.hasOwnProperty.call;
        }
    });

    it("should set deep path", async () => {
        const query = { bla: {} };

        deepSet(query, "bla.foo", "OKAY");

        strictEqual(query.bla.foo, "OKAY");
    });

    it("should set file paths of the GraphQL multipart request spec", async () => {
        const query = { variables: { file: null, files: [null] } };

        deepSet(query, "variables.file", "FILE");
        deepSet(query, "variables.files.0", "FILES_0");

        strictEqual(query.variables.file, "FILE");
        strictEqual(query.variables.files[0], "FILES_0");
    });

    it("should set file paths of a batched GraphQL multipart request", async () => {
        const batch = [{ variables: { file: null } }, { variables: { file: null } }];

        deepSet(batch, "0.variables.file", "FILE_0");
        deepSet(batch, "1.variables.file", "FILE_1");

        strictEqual(batch[0].variables.file, "FILE_0");
        strictEqual(batch[1].variables.file, "FILE_1");
    });
});
