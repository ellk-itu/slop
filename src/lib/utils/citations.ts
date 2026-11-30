export interface Citation {
	source: string;
	url: string;
}

export interface ParsedContent {
	text: string;
	citation?: Citation;
}

export interface ParagraphSegment {
	type: 'text' | 'bold' | 'italic' | 'citation';
	content: string; // text for 'text'/'bold'/'italic' type, source|url for 'citation' type
}

/**
 * Parse content for inline citations in the format [citation|source|url]
 * Returns an array of content segments, some with citations
 */
export function parseCitations(content: string): ParsedContent[] {
	const citationRegex = /\[citation\|([^|]+)\|([^\]]+)\]/g;
	const segments: ParsedContent[] = [];

	let lastIndex = 0;
	let match;

	while ((match = citationRegex.exec(content)) !== null) {
		// Add text before citation
		if (match.index > lastIndex) {
			segments.push({
				text: content.substring(lastIndex, match.index),
			});
		}

		// Add citation marker
		segments.push({
			text: '',
			citation: {
				source: match[1].trim(),
				url: match[2].trim(),
			},
		});

		lastIndex = citationRegex.lastIndex;
	}

	// Add remaining text
	if (lastIndex < content.length) {
		segments.push({
			text: content.substring(lastIndex),
		});
	}

	return segments.length > 0 ? segments : [{ text: content }];
}

/**
 * Parse a paragraph for citations, bold text, and italic text, return segments for inline rendering
 */
export function parseParagraphSegments(paragraph: string): ParagraphSegment[] {
	const citationRegex = /\[citation\|([^|]+)\|([^\]]+)\]/;
	const boldRegex = /\*\*([^*]+)\*\*/;
	const italicRegex = /\*(?!\*)([^*]+)\*(?!\*)/;
	const segments: ParagraphSegment[] = [];

	let remaining = paragraph;
	let citationMatch;
	let boldMatch;
	let italicMatch;

	while (remaining.length > 0) {
		citationMatch = remaining.match(citationRegex);
		boldMatch = remaining.match(boldRegex);
		italicMatch = remaining.match(italicRegex);

		// Determine which comes first
		let nextIndex = remaining.length;
		let matchType: 'citation' | 'bold' | 'italic' | null = null;
		let match;

		const matches = [
			{ index: citationMatch?.index, type: 'citation' as const, match: citationMatch },
			{ index: boldMatch?.index, type: 'bold' as const, match: boldMatch },
			{ index: italicMatch?.index, type: 'italic' as const, match: italicMatch },
		].filter(m => m.index !== undefined);

		if (matches.length > 0) {
			matches.sort((a, b) => a.index! - b.index!);
			nextIndex = matches[0].index!;
			matchType = matches[0].type;
			match = matches[0].match;
		}

		// Add text before the next match
		if (nextIndex > 0) {
			const beforeText = remaining.substring(0, nextIndex);
			segments.push({ type: 'text', content: beforeText });
		}

		// Add the match if found
		if (matchType === 'citation' && match) {
			segments.push({
				type: 'citation',
				content: `${match[1].trim()}|${match[2].trim()}`,
			});
			remaining = remaining.substring(nextIndex + match[0].length);
		} else if (matchType === 'bold' && match) {
			segments.push({
				type: 'bold',
				content: match[1],
			});
			remaining = remaining.substring(nextIndex + match[0].length);
		} else if (matchType === 'italic' && match) {
			segments.push({
				type: 'italic',
				content: match[1],
			});
			remaining = remaining.substring(nextIndex + match[0].length);
		} else {
			// No more matches
			break;
		}
	}

	return segments.length > 0 ? segments : [{ type: 'text', content: paragraph }];
}

/**
 * Remove citations from content, leaving just the text
 */
export function removeCitations(content: string): string {
	return content.replace(/\[citation\|([^|]+)\|([^\]]+)\]/g, '');
}
