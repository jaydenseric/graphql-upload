/**
 * Encodes a multipart request body, as sent by `fetch`, for testing purposes.
 * @param {FormData} formData
 * @returns {Promise<{body: Buffer, headers: object}>}
 * @ignore
 */
module.exports = async function encodeFormData(formData) {
    const response = new Response(formData);

    return {
        body: Buffer.from(await response.arrayBuffer()),
        headers: { "content-type": response.headers.get("content-type") },
    };
};
