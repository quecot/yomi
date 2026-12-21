export interface CommentFinding {
  line: number;
  col: number;
  text: string;
}

export function isAllowedComment(text: string, extOrPath?: string): boolean;
export function scanJavaScript(source: string): CommentFinding[];
export function scanCss(source: string): CommentFinding[];
export function scanAstro(source: string): CommentFinding[];
export function checkSource(source: string, filePath: string): CommentFinding[];
