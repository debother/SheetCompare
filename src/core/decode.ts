export type TextEncodingLabel = 'utf-8' | 'utf-16le' | 'utf-16be' | 'windows-1252';

export interface DecodedText {
  text: string;
  encoding: TextEncodingLabel;
}

/**
 * Decodes file bytes without ever inserting replacement characters.
 *
 * Reading everything as UTF-8 turns every umlaut of a Windows-1252 file (the
 * default "CSV" export of Excel in Germany) into the same U+FFFD character, so
 * "Müller" and "Möller" compare as equal. Windows-1252 maps every byte to its
 * own character, so two different byte sequences always stay different.
 */
export function decodeTableBytes(buffer: ArrayBuffer): DecodedText {
  const bytes = new Uint8Array(buffer);

  if (bytes[0] === 0xff && bytes[1] === 0xfe) {
    return { text: new TextDecoder('utf-16le').decode(bytes), encoding: 'utf-16le' };
  }
  if (bytes[0] === 0xfe && bytes[1] === 0xff) {
    return { text: new TextDecoder('utf-16be').decode(bytes), encoding: 'utf-16be' };
  }

  try {
    return { text: new TextDecoder('utf-8', { fatal: true }).decode(bytes), encoding: 'utf-8' };
  } catch {
    return { text: new TextDecoder('windows-1252').decode(bytes), encoding: 'windows-1252' };
  }
}
