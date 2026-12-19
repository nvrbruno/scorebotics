// Recursively walks an object/array and transforms every value whose key
// matches an id field: 'id', 'userId', 'author_id', 'ID', etc.
// Used symmetrically for both decoding (input) and encoding (output).

const ID_KEY_REGEX = /(^|_)id$/i;

export function isIdKey(key: string): boolean {
  return ID_KEY_REGEX.test(key);
}

type Transform = (value: unknown, key: string) => unknown;

export function walkAndTransformIds<T>(input: T, transform: Transform): T {
  return transformValue(input, '', transform) as T;
}

function transformValue(value: unknown, key: string, transform: Transform): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => transformValue(item, key, transform));
  }

  if (value !== null && typeof value === 'object') {
    if (value instanceof Date) {
      return value;
    }

    const result: Record<string, unknown> = {};
    for (const [childKey, childValue] of Object.entries(value as Record<string, unknown>)) {
      result[childKey] = transformValue(childValue, childKey, transform);
    }
    return result;
  }

  if (isIdKey(key) && (typeof value === 'string' || typeof value === 'number')) {
    return transform(value, key);
  }

  return value;
}
