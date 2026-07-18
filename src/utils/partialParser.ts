/**
 * A utility to parse incomplete JSON strings.
 * As an LLM streams a JSON response token-by-token, the JSON is malformed until
 * the very last token. This parser dynamically closes quotes, brackets, and braces
 * to yield a valid partial JavaScript object in real-time.
 */
export function parsePartialJSON<T = any>(jsonString: string): T {
  let str = jsonString.trim();
  if (!str) return {} as T;

  // Try direct parse first
  try {
    return JSON.parse(str);
  } catch (e) {
    // Fail-soft: attempt to balance JSON tags
  }

  // Check structure
  if (!str.startsWith('{')) {
    return {} as T;
  }

  let inString = false;
  let escape = false;
  const stack: ('{' | '[')[] = [];
  let cleanString = "";

  for (let i = 0; i < str.length; i++) {
    const char = str[i];
    cleanString += char;

    if (escape) {
      escape = false;
      continue;
    }

    if (char === '\\') {
      escape = true;
      continue;
    }

    if (char === '"') {
      inString = !inString;
      continue;
    }

    if (!inString) {
      if (char === '{') {
        stack.push('{');
      } else if (char === '[') {
        stack.push('[');
      } else if (char === '}') {
        if (stack[stack.length - 1] === '{') {
          stack.pop();
        }
      } else if (char === ']') {
        if (stack[stack.length - 1] === '[') {
          stack.pop();
        }
      }
    }
  }

  // If we ended inside a string, close it
  if (inString) {
    if (cleanString.endsWith('\\')) {
      cleanString = cleanString.slice(0, -1);
    }
    cleanString += '"';
  }

  // Remove any trailing comma or dangling property name:
  // e.g. {"name":"Gauransh", "title":
  cleanString = cleanString.trim();
  
  // Clean up trailing commas
  if (cleanString.endsWith(',')) {
    cleanString = cleanString.slice(0, -1).trim();
  }

  // Handle incomplete key-value structures like: {"name": "Gauransh", "skills"
  // or {"name": "Gauransh", "skills":
  // We can strip unclosed key-values from the end of the object
  let balanced = cleanString;
  if (!inString) {
    // Strip trailing incomplete key: e.g. , "someKey
    balanced = balanced.replace(/,\s*"[^"]*$/g, '');
    // Strip trailing colon: e.g. , "someKey":
    balanced = balanced.replace(/,\s*"[^"]*"\s*:$/g, '');
  }

  // Close open brackets/braces
  for (let i = stack.length - 1; i >= 0; i--) {
    const openType = stack[i];
    balanced = balanced.trim();
    if (balanced.endsWith(',')) {
      balanced = balanced.slice(0, -1).trim();
    }
    if (openType === '{') {
      balanced += '}';
    } else if (openType === '[') {
      balanced += ']';
    }
  }

  // Try parsing the balanced string
  try {
    return JSON.parse(balanced);
  } catch (e1) {
    // Ultimate fallback: strip the last property property-by-property until it parses
    try {
      let trimmed = balanced;
      const lastPropertyIndex = trimmed.lastIndexOf(',');
      if (lastPropertyIndex !== -1) {
        trimmed = trimmed.substring(0, lastPropertyIndex) + '}';
        return JSON.parse(trimmed);
      }
    } catch (e2) {
      // Return empty if everything fails
    }
    return {} as T;
  }
}
