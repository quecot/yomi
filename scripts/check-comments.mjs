import { execFileSync } from "node:child_process";
import { lstatSync, readFileSync } from "node:fs";
import { extname, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const CHECKED_EXTENSIONS = new Set([
  ".js",
  ".mjs",
  ".cjs",
  ".ts",
  ".mts",
  ".cts",
  ".css",
  ".astro",
]);

const JS_EXTENSIONS = new Set([".js", ".mjs", ".cjs"]);

const IGNORED_PREFIXES = [
  "dist/",
  "mobile/dist/",
  "mobile/public/",
  "mobile/generated/",
  "mobile/.astro/",
  "mobile/.wrangler/",
  "releases/",
  "node_modules/",
  "mobile/node_modules/",
];

const JS_MIME_TYPES = new Set([
  "",
  "module",
  "text/javascript",
  "application/javascript",
  "text/ecmascript",
  "application/ecmascript",
  "text/jscript",
  "text/livescript",
  "application/x-javascript",
  "text/x-javascript",
  "text/x-ecmascript",
  "application/x-ecmascript",
]);

const REGEX_KEYWORDS = new Set([
  "await",
  "case",
  "default",
  "delete",
  "do",
  "else",
  "export",
  "extends",
  "in",
  "instanceof",
  "new",
  "of",
  "return",
  "throw",
  "typeof",
  "void",
  "yield",
]);

const CONTROL_KEYWORDS = new Set(["if", "while", "for", "with"]);

const RULE_LIST =
  "[A-Za-z0-9@_][A-Za-z0-9@_/-]*(?:\\s*,\\s*[A-Za-z0-9@_][A-Za-z0-9@_/-]*)*";
const TRIPLE_SLASH_RE = /^\/\/\/\s*<reference\b[\s\S]*\/>$/;
const TS_EXPECT_ERROR_RE = /^\/\/\s*@ts-expect-error\s+\S/;
const SINGLE_LINE_DISABLE_RE = new RegExp(
  `^\\/\\/\\s*(?:eslint|oxlint|bun-lint)-disable-next-line\\s+${RULE_LIST}\\s+--\\s+\\S`,
);
const BLOCK_DISABLE_RE = new RegExp(
  `^\\/\\*\\s*(?:eslint|oxlint|bun-lint)-disable\\s+${RULE_LIST}\\s+--\\s+\\S[\\s\\S]*\\*\\/$`,
);
const BLOCK_ENABLE_RE = new RegExp(
  `^\\/\\*\\s*(?:eslint|oxlint|bun-lint)-enable(?:\\s+${RULE_LIST})?\\s*\\*\\/$`,
);
const FMT_IGNORE_RE = /^\/\/\s*(?:oxfmt|prettier|bun-fmt)-ignore$/;
const BUNDLER_DIRECTIVE_RE = /^\/\*\s*(?:@vite-ignore|#__PURE__)\s*\*\/$/;

function isValidJsDocType(raw) {
  const match = raw.match(/^\/\*\*\s*@type\s+\{/);
  if (!match) return false;
  let i = match[0].length - 1;
  const end = raw.length - 2;
  if (!raw.endsWith("*/") || i >= end) return false;
  let depth = 0;
  while (i < end) {
    const ch = raw[i];
    if (ch === "'" || ch === '"') {
      i++;
      while (i < end) {
        if (raw[i] === "\\") {
          i += 2;
          continue;
        }
        if (raw[i] === ch) {
          i++;
          break;
        }
        i++;
      }
      continue;
    }
    if (ch === "{") {
      depth++;
    } else if (ch === "}") {
      depth--;
      if (depth === 0) {
        const inner = raw.slice(match[0].length, i).trim();
        const rest = raw.slice(i + 1, end);
        return inner.length > 0 && /^\s*$/.test(rest);
      }
    }
    i++;
  }
  return false;
}

function buildLineStarts(source) {
  const starts = [0];
  for (let i = 0; i < source.length; i++) {
    const ch = source.charCodeAt(i);
    if (ch === 13) {
      if (source.charCodeAt(i + 1) === 10) i++;
      starts.push(i + 1);
    } else if (ch === 10) {
      starts.push(i + 1);
    }
  }
  return starts;
}

function offsetToLineCol(lineStarts, offset, baseLine = 1, baseCol = 1) {
  let lo = 0;
  let hi = lineStarts.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (lineStarts[mid] <= offset) lo = mid + 1;
    else hi = mid - 1;
  }
  const subLine = hi + 1;
  const subCol = offset - lineStarts[hi] + 1;
  if (subLine === 1) {
    return { line: baseLine, col: baseCol + subCol - 1 };
  }
  return { line: baseLine + subLine - 1, col: subCol };
}

function isDigit(code) {
  return code >= 48 && code <= 57;
}

function isIdentStart(code) {
  return (
    (code >= 65 && code <= 90) ||
    (code >= 97 && code <= 122) ||
    code === 95 ||
    code === 36
  );
}

function isIdentPart(code) {
  return isIdentStart(code) || isDigit(code);
}

function isAsciiLetter(code) {
  return (code >= 65 && code <= 90) || (code >= 97 && code <= 122);
}

function isTagNameBoundary(code) {
  return (
    Number.isNaN(code) ||
    code === 32 ||
    code === 9 ||
    code === 10 ||
    code === 13 ||
    code === 12 ||
    code === 62 ||
    code === 47
  );
}

function readTagAttributesEnd(source, start) {
  let i = start;
  while (i < source.length) {
    const ch = source[i];
    if (ch === '"' || ch === "'") {
      i++;
      while (i < source.length && source[i] !== ch) i++;
      i++;
      continue;
    }
    if (ch === ">") return i;
    i++;
  }
  return -1;
}

function getAttributeValue(attrs, name) {
  const re = new RegExp(
    `(?:^|\\s)${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'=<>` + "`]+))",
    "i",
  );
  const match = attrs.match(re);
  if (!match) return null;
  return match[1] ?? match[2] ?? match[3] ?? "";
}

function isJsMimeType(attrs, allowMaskedPlaceholder = false) {
  const rawType = getAttributeValue(attrs, "type");
  if (rawType === null) return true;
  const mime = rawType.split(";")[0].trim().toLowerCase();
  if (allowMaskedPlaceholder && /(?:^|[\s/])_(?:$|[\s/])/.test(mime)) {
    return true;
  }
  return JS_MIME_TYPES.has(mime);
}

function findClosingTag(source, start, tagName) {
  const needle = `</${tagName}`;
  let idx = start;
  while (idx < source.length) {
    const found = source.toLowerCase().indexOf(needle, idx);
    if (found === -1) return -1;
    const after = source.charCodeAt(found + needle.length);
    if (
      after === 62 ||
      after === 32 ||
      after === 9 ||
      after === 10 ||
      after === 13
    ) {
      return found;
    }
    idx = found + needle.length;
  }
  return -1;
}

function maskSpan(raw) {
  if (raw.length === 0) return "";
  return "_" + raw.slice(1).replace(/[^\r\n]/g, " ");
}

function scanEmbeddedScripts(
  templateText,
  templateStartOffset,
  outerLineStarts,
  baseLine,
  baseCol,
  out,
) {
  let i = 0;
  const lower = templateText.toLowerCase();
  while (i < templateText.length) {
    const open = lower.indexOf("<script", i);
    if (open === -1) break;
    if (!isTagNameBoundary(templateText.charCodeAt(open + 7))) {
      i = open + 7;
      continue;
    }
    const tagEnd = readTagAttributesEnd(templateText, open + 7);
    if (tagEnd === -1) break;
    const attrs = templateText.slice(open + 7, tagEnd);
    const selfClosing = attrs.trimEnd().endsWith("/");
    if (selfClosing) {
      i = tagEnd + 1;
      continue;
    }
    const contentStart = tagEnd + 1;
    const closeStart = findClosingTag(templateText, contentStart, "script");
    if (closeStart === -1) break;
    const closeEnd = templateText.indexOf(">", closeStart);
    if (isJsMimeType(attrs, true)) {
      const scriptSource = templateText.slice(contentStart, closeStart);
      const pos = offsetToLineCol(
        outerLineStarts,
        templateStartOffset + contentStart,
        baseLine,
        baseCol,
      );
      const nested = scanJavaScript(scriptSource, pos.line, pos.col);
      for (const item of nested) out.push(item);
    }
    i = closeEnd === -1 ? closeStart + 9 : closeEnd + 1;
  }
}

export function scanJavaScript(source, baseLine = 1, baseCol = 1) {
  const comments = [];
  const lineStarts = buildLineStarts(source);
  const templateStack = [];
  const parenStack = [];
  let i = 0;
  const len = source.length;
  let canStartRegex = true;
  let prevWasDot = false;
  let prevKeyword = "";

  function scanTemplateChunk(frame) {
    while (i < len) {
      const ch = source[i];
      if (ch === "\\") {
        frame.text += i + 1 < len ? source.slice(i, i + 2) : ch;
        i += 2;
        continue;
      }
      if (ch === "`") {
        i++;
        templateStack.pop();
        if (frame.text.toLowerCase().includes("<script")) {
          scanEmbeddedScripts(
            frame.text,
            frame.startOffset,
            lineStarts,
            baseLine,
            baseCol,
            comments,
          );
        }
        canStartRegex = false;
        prevWasDot = false;
        prevKeyword = "";
        return;
      }
      if (ch === "$" && source[i + 1] === "{") {
        frame.exprStart = i;
        i += 2;
        frame.braceDepth = 0;
        canStartRegex = true;
        prevWasDot = false;
        prevKeyword = "";
        return;
      }
      frame.text += ch;
      i++;
    }
    templateStack.pop();
  }

  while (i < len) {
    const ch = source[i];
    const code = source.charCodeAt(i);

    if (
      ch === " " ||
      ch === "\t" ||
      ch === "\r" ||
      ch === "\n" ||
      ch === "\f" ||
      ch === "\v"
    ) {
      i++;
      continue;
    }

    if (ch === "/" && source[i + 1] === "/") {
      const start = i;
      i += 2;
      while (i < len && source[i] !== "\n" && source[i] !== "\r") i++;
      const pos = offsetToLineCol(lineStarts, start, baseLine, baseCol);
      comments.push({
        text: source.slice(start, i),
        line: pos.line,
        col: pos.col,
      });
      continue;
    }

    if (ch === "/" && source[i + 1] === "*") {
      const start = i;
      i += 2;
      while (i < len && !(source[i] === "*" && source[i + 1] === "/")) i++;
      if (i < len) i += 2;
      const pos = offsetToLineCol(lineStarts, start, baseLine, baseCol);
      comments.push({
        text: source.slice(start, i),
        line: pos.line,
        col: pos.col,
      });
      continue;
    }

    if (ch === "'" || ch === '"') {
      const quote = ch;
      i++;
      while (i < len) {
        if (source[i] === "\\") {
          i += 2;
          continue;
        }
        if (source[i] === quote) {
          i++;
          break;
        }
        if (source[i] === "\n" || source[i] === "\r") break;
        i++;
      }
      canStartRegex = false;
      prevWasDot = false;
      prevKeyword = "";
      continue;
    }

    if (ch === "`") {
      i++;
      const frame = {
        startOffset: i,
        text: "",
        braceDepth: 0,
        exprStart: -1,
      };
      templateStack.push(frame);
      scanTemplateChunk(frame);
      continue;
    }

    if (ch === "/") {
      if (canStartRegex) {
        i++;
        let inClass = false;
        while (i < len) {
          const rc = source[i];
          if (rc === "\\") {
            i += 2;
            continue;
          }
          if (rc === "[") {
            inClass = true;
            i++;
            continue;
          }
          if (rc === "]") {
            inClass = false;
            i++;
            continue;
          }
          if (rc === "/" && !inClass) {
            i++;
            while (i < len && isAsciiLetter(source.charCodeAt(i))) i++;
            break;
          }
          if (rc === "\n" || rc === "\r") break;
          i++;
        }
        canStartRegex = false;
      } else {
        i += source[i + 1] === "=" ? 2 : 1;
        canStartRegex = true;
      }
      prevWasDot = false;
      prevKeyword = "";
      continue;
    }

    if (ch === "?") {
      if (source[i + 1] === "." && !isDigit(source.charCodeAt(i + 2))) {
        i += 2;
        prevWasDot = true;
        canStartRegex = false;
        prevKeyword = "";
        continue;
      }
      i += source[i + 1] === "?" || source[i + 1] === "=" ? 2 : 1;
      canStartRegex = true;
      prevWasDot = false;
      prevKeyword = "";
      continue;
    }

    if (ch === ".") {
      if (!isDigit(source.charCodeAt(i + 1))) {
        i++;
        prevWasDot = true;
        canStartRegex = false;
        prevKeyword = "";
        continue;
      }
    }

    if (isDigit(code) || ch === ".") {
      i++;
      while (i < len) {
        const nc = source[i];
        const ncode = source.charCodeAt(i);
        if (isIdentPart(ncode) || nc === ".") {
          i++;
          continue;
        }
        if (
          (nc === "+" || nc === "-") &&
          (source[i - 1] === "e" || source[i - 1] === "E")
        ) {
          i++;
          continue;
        }
        break;
      }
      canStartRegex = false;
      prevWasDot = false;
      prevKeyword = "";
      continue;
    }

    if (isIdentStart(code)) {
      const start = i;
      i++;
      while (i < len && isIdentPart(source.charCodeAt(i))) i++;
      const word = source.slice(start, i);
      if (prevWasDot) {
        canStartRegex = false;
        prevKeyword = "";
      } else if (REGEX_KEYWORDS.has(word)) {
        canStartRegex = true;
        prevKeyword = word;
      } else {
        canStartRegex = false;
        prevKeyword = word;
      }
      prevWasDot = false;
      continue;
    }

    if (ch === "(") {
      parenStack.push(CONTROL_KEYWORDS.has(prevKeyword));
      i++;
      canStartRegex = true;
      prevWasDot = false;
      prevKeyword = "";
      continue;
    }

    if (ch === ")") {
      const isControl = parenStack.pop() ?? false;
      i++;
      canStartRegex = isControl;
      prevWasDot = false;
      prevKeyword = "";
      continue;
    }

    if (ch === "{") {
      if (templateStack.length > 0) {
        templateStack[templateStack.length - 1].braceDepth++;
      }
      i++;
      canStartRegex = true;
      prevWasDot = false;
      prevKeyword = "";
      continue;
    }

    if (ch === "}") {
      if (templateStack.length > 0) {
        const top = templateStack[templateStack.length - 1];
        if (top.braceDepth === 0) {
          top.text += maskSpan(source.slice(top.exprStart, i + 1));
          top.exprStart = -1;
          i++;
          scanTemplateChunk(top);
          continue;
        }
        top.braceDepth--;
      }
      i++;
      canStartRegex = true;
      prevWasDot = false;
      prevKeyword = "";
      continue;
    }

    if (ch === "]") {
      i++;
      canStartRegex = false;
      prevWasDot = false;
      prevKeyword = "";
      continue;
    }

    if ((ch === "+" || ch === "-") && source[i + 1] === ch) {
      i += 2;
      prevWasDot = false;
      prevKeyword = "";
      continue;
    }

    i++;
    canStartRegex = true;
    prevWasDot = false;
    prevKeyword = "";
  }

  return comments;
}

export function scanCss(source, baseLine = 1, baseCol = 1) {
  const comments = [];
  const lineStarts = buildLineStarts(source);
  let i = 0;
  const len = source.length;

  while (i < len) {
    const ch = source[i];

    if (ch === "/" && source[i + 1] === "*") {
      const start = i;
      i += 2;
      while (i < len && !(source[i] === "*" && source[i + 1] === "/")) i++;
      if (i < len) i += 2;
      const pos = offsetToLineCol(lineStarts, start, baseLine, baseCol);
      comments.push({
        text: source.slice(start, i),
        line: pos.line,
        col: pos.col,
      });
      continue;
    }

    if (ch === "'" || ch === '"') {
      const quote = ch;
      i++;
      while (i < len) {
        if (source[i] === "\\") {
          i += 2;
          continue;
        }
        if (source[i] === quote) {
          i++;
          break;
        }
        i++;
      }
      continue;
    }

    if (
      (ch === "u" || ch === "U") &&
      source.slice(i, i + 4).toLowerCase() === "url("
    ) {
      const prevCode = i > 0 ? source.charCodeAt(i - 1) : 0;
      const isStandalone = !isIdentPart(prevCode) && prevCode !== 45;
      if (isStandalone) {
        i += 4;
        while (i < len) {
          const uc = source[i];
          if (uc === "\\") {
            i += 2;
            continue;
          }
          if (uc === "'" || uc === '"') {
            const quote = uc;
            i++;
            while (i < len) {
              if (source[i] === "\\") {
                i += 2;
                continue;
              }
              if (source[i] === quote) {
                i++;
                break;
              }
              i++;
            }
            continue;
          }
          if (uc === ")") {
            i++;
            break;
          }
          i++;
        }
        continue;
      }
    }

    i++;
  }

  return comments;
}

function scanJsDelimiter(source, start, mode) {
  const len = source.length;
  const templateStack = [];
  const parenStack = [];
  let i = start;
  let braceDepth = mode === "brace" ? 1 : 0;
  let canStartRegex = true;
  let prevWasDot = false;
  let prevKeyword = "";
  let atLineStart = true;

  function skipTemplateChunk() {
    while (i < len) {
      const ch = source[i];
      if (ch === "\\") {
        i += 2;
        continue;
      }
      if (ch === "`") {
        i++;
        templateStack.pop();
        canStartRegex = false;
        prevWasDot = false;
        prevKeyword = "";
        atLineStart = false;
        return;
      }
      if (ch === "$" && source[i + 1] === "{") {
        i += 2;
        templateStack[templateStack.length - 1] = 0;
        canStartRegex = true;
        prevWasDot = false;
        prevKeyword = "";
        atLineStart = false;
        return;
      }
      i++;
    }
    templateStack.pop();
  }

  while (i < len) {
    const ch = source[i];
    const code = source.charCodeAt(i);

    if (
      mode === "frontmatter" &&
      atLineStart &&
      templateStack.length === 0 &&
      source.startsWith("---", i)
    ) {
      const after = source[i + 3];
      if (after === "\n" || after === "\r" || after === undefined) {
        return i;
      }
    }

    if (ch === "\n") {
      i++;
      atLineStart = true;
      continue;
    }

    if (ch === "\r") {
      i += source[i + 1] === "\n" ? 2 : 1;
      atLineStart = true;
      continue;
    }

    if (ch === " " || ch === "\t" || ch === "\f" || ch === "\v") {
      i++;
      continue;
    }

    atLineStart = false;

    if (ch === "/" && source[i + 1] === "/") {
      i += 2;
      while (i < len && source[i] !== "\n" && source[i] !== "\r") i++;
      continue;
    }

    if (ch === "/" && source[i + 1] === "*") {
      i += 2;
      while (i < len && !(source[i] === "*" && source[i + 1] === "/")) i++;
      if (i < len) i += 2;
      continue;
    }

    if (ch === "'" || ch === '"') {
      const quote = ch;
      i++;
      while (i < len) {
        if (source[i] === "\\") {
          i += 2;
          continue;
        }
        if (source[i] === quote) {
          i++;
          break;
        }
        if (source[i] === "\n" || source[i] === "\r") break;
        i++;
      }
      canStartRegex = false;
      prevWasDot = false;
      prevKeyword = "";
      continue;
    }

    if (ch === "`") {
      i++;
      templateStack.push(-1);
      skipTemplateChunk();
      continue;
    }

    if (ch === "/") {
      if (canStartRegex) {
        i++;
        let inClass = false;
        while (i < len) {
          const rc = source[i];
          if (rc === "\\") {
            i += 2;
            continue;
          }
          if (rc === "[") {
            inClass = true;
            i++;
            continue;
          }
          if (rc === "]") {
            inClass = false;
            i++;
            continue;
          }
          if (rc === "/" && !inClass) {
            i++;
            while (i < len && isAsciiLetter(source.charCodeAt(i))) i++;
            break;
          }
          if (rc === "\n" || rc === "\r") break;
          i++;
        }
        canStartRegex = false;
      } else {
        i += source[i + 1] === "=" ? 2 : 1;
        canStartRegex = true;
      }
      prevWasDot = false;
      prevKeyword = "";
      continue;
    }

    if (ch === "?") {
      if (source[i + 1] === "." && !isDigit(source.charCodeAt(i + 2))) {
        i += 2;
        prevWasDot = true;
        canStartRegex = false;
        prevKeyword = "";
        continue;
      }
      i += source[i + 1] === "?" || source[i + 1] === "=" ? 2 : 1;
      canStartRegex = true;
      prevWasDot = false;
      prevKeyword = "";
      continue;
    }

    if (ch === "." && !isDigit(source.charCodeAt(i + 1))) {
      i++;
      prevWasDot = true;
      canStartRegex = false;
      prevKeyword = "";
      continue;
    }

    if (isDigit(code) || ch === ".") {
      i++;
      while (i < len) {
        const nc = source[i];
        const ncode = source.charCodeAt(i);
        if (isIdentPart(ncode) || nc === ".") {
          i++;
          continue;
        }
        if (
          (nc === "+" || nc === "-") &&
          (source[i - 1] === "e" || source[i - 1] === "E")
        ) {
          i++;
          continue;
        }
        break;
      }
      canStartRegex = false;
      prevWasDot = false;
      prevKeyword = "";
      continue;
    }

    if (isIdentStart(code)) {
      const wordStart = i;
      i++;
      while (i < len && isIdentPart(source.charCodeAt(i))) i++;
      const word = source.slice(wordStart, i);
      if (prevWasDot) {
        canStartRegex = false;
        prevKeyword = "";
      } else if (REGEX_KEYWORDS.has(word)) {
        canStartRegex = true;
        prevKeyword = word;
      } else {
        canStartRegex = false;
        prevKeyword = word;
      }
      prevWasDot = false;
      continue;
    }

    if (ch === "(") {
      parenStack.push(CONTROL_KEYWORDS.has(prevKeyword));
      i++;
      canStartRegex = true;
      prevWasDot = false;
      prevKeyword = "";
      continue;
    }

    if (ch === ")") {
      const isControl = parenStack.pop() ?? false;
      i++;
      canStartRegex = isControl;
      prevWasDot = false;
      prevKeyword = "";
      continue;
    }

    if (ch === "{") {
      if (templateStack.length > 0) {
        templateStack[templateStack.length - 1]++;
      } else if (mode === "brace") {
        braceDepth++;
      }
      i++;
      canStartRegex = true;
      prevWasDot = false;
      prevKeyword = "";
      continue;
    }

    if (ch === "}") {
      if (templateStack.length > 0) {
        if (templateStack[templateStack.length - 1] === 0) {
          i++;
          skipTemplateChunk();
          continue;
        }
        templateStack[templateStack.length - 1]--;
      } else if (mode === "brace") {
        braceDepth--;
        if (braceDepth === 0) return i;
      }
      i++;
      canStartRegex = true;
      prevWasDot = false;
      prevKeyword = "";
      continue;
    }

    if (ch === "]") {
      i++;
      canStartRegex = false;
      prevWasDot = false;
      prevKeyword = "";
      continue;
    }

    if ((ch === "+" || ch === "-") && source[i + 1] === ch) {
      i += 2;
      prevWasDot = false;
      prevKeyword = "";
      continue;
    }

    i++;
    canStartRegex = true;
    prevWasDot = false;
    prevKeyword = "";
  }

  return -1;
}

function readAstroTagEnd(source, start, lineStarts, comments) {
  let i = start;
  while (i < source.length) {
    const ch = source[i];
    if (ch === '"' || ch === "'") {
      i++;
      while (i < source.length && source[i] !== ch) i++;
      i++;
      continue;
    }
    if (ch === "{") {
      const closeBrace = scanJsDelimiter(source, i + 1, "brace");
      const exprEnd = closeBrace === -1 ? source.length : closeBrace;
      const exprText = source.slice(i + 1, exprEnd);
      const pos = offsetToLineCol(lineStarts, i + 1);
      const found = scanJavaScript(exprText, pos.line, pos.col);
      for (const item of found) comments.push(item);
      i = closeBrace === -1 ? source.length : closeBrace + 1;
      continue;
    }
    if (ch === ">") return i;
    i++;
  }
  return -1;
}

export function scanAstro(source) {
  const comments = [];
  const lineStarts = buildLineStarts(source);
  let i = 0;
  const len = source.length;

  if (source.startsWith("---")) {
    const afterOpen = source[3];
    if (afterOpen === "\n" || afterOpen === "\r" || afterOpen === undefined) {
      let bodyStart = 3;
      if (source[bodyStart] === "\r" && source[bodyStart + 1] === "\n") {
        bodyStart += 2;
      } else if (source[bodyStart] === "\n" || source[bodyStart] === "\r") {
        bodyStart += 1;
      }
      const closeFrontmatter = scanJsDelimiter(
        source,
        bodyStart,
        "frontmatter",
      );
      if (closeFrontmatter !== -1) {
        const frontmatter = source.slice(bodyStart, closeFrontmatter);
        const pos = offsetToLineCol(lineStarts, bodyStart);
        const found = scanJavaScript(frontmatter, pos.line, pos.col);
        for (const item of found) comments.push(item);
        i = closeFrontmatter + 3;
      }
    }
  }

  while (i < len) {
    if (source.startsWith("<!--", i)) {
      const start = i;
      const close = source.indexOf("-->", i + 4);
      i = close === -1 ? len : close + 3;
      const pos = offsetToLineCol(lineStarts, start);
      comments.push({
        text: source.slice(start, i),
        line: pos.line,
        col: pos.col,
      });
      continue;
    }

    if (source[i] === "{") {
      const closeBrace = scanJsDelimiter(source, i + 1, "brace");
      const exprEnd = closeBrace === -1 ? len : closeBrace;
      const exprText = source.slice(i + 1, exprEnd);
      const pos = offsetToLineCol(lineStarts, i + 1);
      const found = scanJavaScript(exprText, pos.line, pos.col);
      for (const item of found) comments.push(item);
      i = closeBrace === -1 ? len : closeBrace + 1;
      continue;
    }

    if (source[i] === "<") {
      const lower = source.slice(i, i + 8).toLowerCase();
      if (
        lower.startsWith("<script") &&
        isTagNameBoundary(source.charCodeAt(i + 7))
      ) {
        const tagEnd = readTagAttributesEnd(source, i + 7);
        if (tagEnd === -1) break;
        const attrs = source.slice(i + 7, tagEnd);
        if (attrs.trimEnd().endsWith("/")) {
          i = tagEnd + 1;
          continue;
        }
        const contentStart = tagEnd + 1;
        const closeStart = findClosingTag(source, contentStart, "script");
        if (closeStart === -1) break;
        if (isJsMimeType(attrs)) {
          const scriptText = source.slice(contentStart, closeStart);
          const pos = offsetToLineCol(lineStarts, contentStart);
          const found = scanJavaScript(scriptText, pos.line, pos.col);
          for (const item of found) comments.push(item);
        }
        const closeEnd = source.indexOf(">", closeStart);
        i = closeEnd === -1 ? closeStart + 9 : closeEnd + 1;
        continue;
      }

      if (
        lower.startsWith("<style") &&
        isTagNameBoundary(source.charCodeAt(i + 6))
      ) {
        const tagEnd = readTagAttributesEnd(source, i + 6);
        if (tagEnd === -1) break;
        const attrs = source.slice(i + 6, tagEnd);
        if (attrs.trimEnd().endsWith("/")) {
          i = tagEnd + 1;
          continue;
        }
        const contentStart = tagEnd + 1;
        const closeStart = findClosingTag(source, contentStart, "style");
        if (closeStart === -1) break;
        const styleText = source.slice(contentStart, closeStart);
        const pos = offsetToLineCol(lineStarts, contentStart);
        const found = scanCss(styleText, pos.line, pos.col);
        for (const item of found) comments.push(item);
        const closeEnd = source.indexOf(">", closeStart);
        i = closeEnd === -1 ? closeStart + 8 : closeEnd + 1;
        continue;
      }

      const nextCode = source.charCodeAt(i + 1);
      if (isAsciiLetter(nextCode) || nextCode === 47 || nextCode === 33) {
        const tagEnd = readAstroTagEnd(source, i + 1, lineStarts, comments);
        if (tagEnd === -1) break;
        i = tagEnd + 1;
        continue;
      }
    }

    i++;
  }

  return comments;
}

export function isAllowedComment(raw, extOrPath = ".ts") {
  const normalizedExt = /^\.[^./\\]+$/.test(extOrPath)
    ? extOrPath.toLowerCase()
    : extname(extOrPath).toLowerCase();
  if (raw.startsWith("//")) {
    const trimmed = raw.trimEnd();
    return (
      TRIPLE_SLASH_RE.test(trimmed) ||
      TS_EXPECT_ERROR_RE.test(trimmed) ||
      SINGLE_LINE_DISABLE_RE.test(trimmed) ||
      FMT_IGNORE_RE.test(trimmed)
    );
  }
  if (raw.startsWith("/*")) {
    const trimmed = raw.trim();
    if (
      BLOCK_DISABLE_RE.test(trimmed) ||
      BLOCK_ENABLE_RE.test(trimmed) ||
      BUNDLER_DIRECTIVE_RE.test(trimmed)
    ) {
      return true;
    }
    if (JS_EXTENSIONS.has(normalizedExt) && isValidJsDocType(trimmed)) {
      return true;
    }
    return false;
  }
  return false;
}

export function checkSource(source, filePath) {
  const ext = extname(filePath).toLowerCase();
  let found = [];
  if (ext === ".astro") found = scanAstro(source);
  else if (ext === ".css") found = scanCss(source);
  else if (CHECKED_EXTENSIONS.has(ext)) found = scanJavaScript(source);
  else return [];

  const violations = [];
  for (const comment of found) {
    if (!isAllowedComment(comment.text, ext)) {
      violations.push({
        file: filePath,
        line: comment.line,
        col: comment.col,
        text: comment.text,
      });
    }
  }
  return violations;
}

function shouldSkipPath(relPath) {
  const ext = extname(relPath).toLowerCase();
  if (!CHECKED_EXTENSIONS.has(ext)) return true;
  return IGNORED_PREFIXES.some((prefix) => relPath.startsWith(prefix));
}

function runGit(args, cwd) {
  return execFileSync("git", args, {
    cwd,
    encoding: "utf8",
    maxBuffer: 32 * 1024 * 1024,
  });
}

function runCli() {
  const args = process.argv.slice(2);
  const staged = args[0] === "--staged";
  const repoRoot = runGit(
    ["rev-parse", "--show-toplevel"],
    process.cwd(),
  ).trim();

  let relFiles = [];
  if (staged) {
    const explicitFiles = args.slice(1);
    if (explicitFiles.length > 0) {
      relFiles = explicitFiles.map((file) =>
        relative(repoRoot, resolve(process.cwd(), file)).split(sep).join("/"),
      );
    } else {
      const output = runGit(
        ["diff", "--cached", "--name-only", "--diff-filter=ACMR", "-z"],
        repoRoot,
      );
      relFiles = output.split("\0").filter(Boolean);
    }
  } else {
    const output = runGit(["ls-files", "-z"], repoRoot);
    relFiles = output.split("\0").filter(Boolean);
  }

  const seen = new Set();
  const violations = [];
  let checkedCount = 0;

  for (const relPath of relFiles) {
    const posixPath = relPath.split(sep).join("/");
    if (seen.has(posixPath) || shouldSkipPath(posixPath)) continue;
    seen.add(posixPath);

    let source;
    if (staged) {
      source = runGit(["show", `:${posixPath}`], repoRoot);
    } else {
      const absPath = resolve(repoRoot, posixPath);
      const stats = lstatSync(absPath, { throwIfNoEntry: false });
      if (!stats?.isFile()) continue;
      source = readFileSync(absPath, "utf8");
    }

    checkedCount++;
    const fileViolations = checkSource(source, posixPath);
    for (const violation of fileViolations) {
      violations.push(violation);
    }
  }

  if (violations.length > 0) {
    for (const violation of violations) {
      const snippet = violation.text.replace(/\s+/g, " ").slice(0, 100);
      console.error(
        `${violation.file}:${violation.line}:${violation.col}: ${snippet}`,
      );
    }
    process.exit(1);
  }

  console.log(`Checked ${checkedCount} files: 0 disallowed comments.`);
}

const isMain =
  Boolean(import.meta.main) ||
  (Boolean(process.argv[1]) &&
    resolve(process.argv[1]) === fileURLToPath(import.meta.url));

if (isMain) {
  runCli();
}
