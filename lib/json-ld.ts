/**
 * Serialises data for a <script type="application/ld+json"> block.
 *
 * JSON.stringify alone is not safe inside a script element: a value holding
 * "</script>" ends the block early and anything after it is parsed as HTML.
 * Escaping < and the line separators removes that possibility whatever the
 * data turns out to contain.
 */
export const jsonLd = (data: unknown) =>
  JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
